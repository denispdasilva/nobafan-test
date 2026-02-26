import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabaseClient";
import "./DirectorDashboard.css";
import {
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";

export default function DirectorDashboard({ user }) {
  const directorClubId = user?.user_metadata?.club_id;

  const [teams, setTeams] = useState([]);
  const [events, setEvents] = useState([]);
  const [parentTraining, setParentTraining] = useState([]);
  const [refereeFeedback, setRefereeFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  // -----------------------------
  // FETCH ALL DATA
  // -----------------------------
  const fetchAll = async () => {
    const [teamsRes, eventsRes, parentTrainingRes, refereeFeedbackRes] =
      await Promise.all([
        supabase
          .from("teams")
          .select("id, name, age_group, season, club_id")
          .eq("club_id", directorClubId),

        supabase
          .from("sideline_events")
          .select("id, team_id, event_type, value, created_at")
          .order("created_at", { ascending: true }),

        supabase
          .from("parent_training")
          .select("id, team_id, completed"),

        supabase
          .from("referee_feedback")
          .select("id, team_id, rating, created_at"),
      ]);

    setTeams(teamsRes.data || []);
    setEvents(eventsRes.data || []);
    setParentTraining(parentTrainingRes.data || []);
    setRefereeFeedback(refereeFeedbackRes.data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // -----------------------------
  // HELPERS
  // -----------------------------
  const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

  const computeSHS = (teamId) => {
    const teamEvents = events.filter((e) => e.team_id === teamId);

    const positive = teamEvents.filter((e) => e.event_type === "positive").length;
    const negative = teamEvents.filter((e) => e.event_type === "negative").length;
    const incidents = teamEvents.filter((e) => e.event_type === "incident").length;

    const raw = positive * 5 - negative * 5 - incidents * 3;
    return clamp(70 + raw, 0, 100);
  };

  const computeTrend = (teamId) => {
    const teamEvents = events.filter((e) => e.team_id === teamId);
    if (teamEvents.length < 2) return "→";

    const first = computeSHS(teamId, teamEvents[0]);
    const last = computeSHS(teamId, teamEvents[teamEvents.length - 1]);

    if (last > first) return "▲";
    if (last < first) return "▼";
    return "→";
  };

  const computeBehaviorPercent = (teamId) => {
    const teamEvents = events.filter((e) => e.team_id === teamId);
    if (teamEvents.length === 0) return 0;

    const positive = teamEvents.filter((e) => e.event_type === "positive").length;
    return Math.round((positive / teamEvents.length) * 100);
  };

  const computeIncidentPercent = (teamId) => {
    const teamEvents = events.filter((e) => e.team_id === teamId);
    if (teamEvents.length === 0) return 0;

    const incidents = teamEvents.filter((e) => e.event_type === "incident").length;
    return Math.round((incidents / teamEvents.length) * 100);
  };

  const computeParentTraining = (teamId) => {
    const teamTraining = parentTraining.filter((p) => p.team_id === teamId);
    if (teamTraining.length === 0) return 0;

    const completed = teamTraining.filter((p) => p.completed).length;
    return Math.round((completed / teamTraining.length) * 100);
  };

  const computeRefereeRating = (teamId) => {
    const teamFeedback = refereeFeedback.filter((r) => r.team_id === teamId);
    if (teamFeedback.length === 0) return null;

    const avg =
      teamFeedback.reduce((sum, r) => sum + r.rating, 0) / teamFeedback.length;
    return avg.toFixed(1);
  };

  // -----------------------------
  // KPI CARD DATA
  // -----------------------------
  const kpiData = useMemo(() => {
    if (teams.length === 0) return null;

    const shsValues = teams.map((t) => computeSHS(t.id));
    const avgSHS =
      shsValues.reduce((sum, v) => sum + v, 0) / shsValues.length;

    const trendSparkline = events.map((e, i) => ({
      index: i,
      value: computeSHS(e.team_id),
    }));

    return {
      avgSHS: Math.round(avgSHS),
      totalTeams: teams.length,
      sparkline: trendSparkline,
    };
  }, [teams, events]);

  // -----------------------------
  // GROUP TEAMS BY AGE GROUP
  // -----------------------------
  const groupedTeams = useMemo(() => {
    const groups = {};
    teams.forEach((team) => {
      if (!groups[team.age_group]) groups[team.age_group] = [];
      groups[team.age_group].push(team);
    });
    return groups;
  }, [teams]);

  // -----------------------------
  // FIX: Prevent crash before kpiData exists
  // -----------------------------
  if (loading || !kpiData) {
    return <div className="director-loading">Loading dashboard…</div>;
  }

  return (
    <div className="director-dashboard">
      {/* ----------------------------- */}
      {/* KPI CARDS */}
      {/* ----------------------------- */}
      <div className="kpi-row">
        <div className="kpi-card">
          <h3>Average SHS</h3>
          <div className="kpi-value">{kpiData.avgSHS}</div>

          <div className="kpi-sparkline">
            <ResponsiveContainer width="100%" height={40}>
              <LineChart data={kpiData.sparkline}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="kpi-card">
          <h3>Total Teams</h3>
          <div className="kpi-value">{kpiData.totalTeams}</div>
        </div>
      </div>

      {/* ----------------------------- */}
      {/* TEAM TABLES BY AGE GROUP */}
      {/* ----------------------------- */}
      {Object.keys(groupedTeams)
        .sort()
        .map((ageGroup) => (
          <div key={ageGroup} className="age-group-section">
            <h2 className="age-group-title">{ageGroup}</h2>

            <table className="team-table">
              <thead>
                <tr>
                  <th>Team</th>
                  <th>SHS</th>
                  <th>Trend</th>
                  <th>Behavior %</th>
                  <th>Incident %</th>
                  <th>Parent Training</th>
                  <th>Referee Rating</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {groupedTeams[ageGroup].map((team) => (
                  <tr key={team.id}>
                    <td>{team.name}</td>
                    <td>
                      <span className={`shs-badge shs-${computeSHS(team.id)}`}>
                        {computeSHS(team.id)}
                      </span>
                    </td>
                    <td>{computeTrend(team.id)}</td>
                    <td>{computeBehaviorPercent(team.id)}%</td>
                    <td>{computeIncidentPercent(team.id)}%</td>
                    <td>{computeParentTraining(team.id)}%</td>
                    <td>{computeRefereeRating(team.id) || "—"}</td>
                    <td>
                      <a href={`/teams/${team.id}`} className="view-btn">
                        View
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </div>
  );
}
