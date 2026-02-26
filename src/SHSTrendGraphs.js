import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabaseClient";

export default function SHSTrendGraphs() {
  const [teams, setTeams] = useState([]);
  const [behaviorEvents, setBehaviorEvents] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [refFeedback, setRefFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);

      // Load all teams
      const { data: teamData } = await supabase
        .from("teams")
        .select("*")
        .order("name", { ascending: true });

      setTeams(teamData || []);

      // Load behavior events
      const { data: behaviorData } = await supabase
        .from("behavior_events")
        .select("*")
        .order("created_at", { ascending: true });

      setBehaviorEvents(behaviorData || []);

      // Load incidents
      const { data: incidentData } = await supabase
        .from("incident_logs")
        .select("*")
        .order("created_at", { ascending: true });

      setIncidents(incidentData || []);

      // Load referee feedback
      const { data: refData } = await supabase
        .from("referee_feedback")
        .select("*")
        .order("created_at", { ascending: true });

      setRefFeedback(refData || []);

      setLoading(false);
    }

    loadData();
  }, []);

  if (loading) {
    return <p style={{ padding: 20 }}>Loading SHS trend graphs…</p>;
  }

  // --- SHS CALCULATION FOR A GIVEN DATE RANGE ---

  function calculateSHSForTeam(teamId, upToDate) {
    const b = behaviorEvents.filter(
      (e) => e.team_id === teamId && new Date(e.created_at) <= upToDate
    );
    const i = incidents.filter(
      (e) => e.team_id === teamId && new Date(e.created_at) <= upToDate
    );
    const r = refFeedback.filter(
      (e) => e.team_id === teamId && new Date(e.created_at) <= upToDate
    );

    const behaviorScore = (() => {
      if (b.length === 0) return 100;
      const total = b.reduce((sum, e) => sum + (e.value || 0), 0);
      return Math.max(0, Math.min(100, 100 - total));
    })();

    const incidentScore = (() => {
      if (i.length === 0) return 100;
      const total = i.reduce((sum, e) => sum + (e.severity_value || 0), 0);
      return Math.max(0, Math.min(100, 100 - total));
    })();

    const refereeScore = (() => {
      if (r.length === 0) return 100;
      const avg =
        r.reduce((sum, e) => sum + (e.rating || 0), 0) / r.length;
      return Math.round(avg * 20);
    })();

    return Math.round(
      (behaviorScore + incidentScore + refereeScore) / 3
    );
  }

  // --- BUILD TIME SERIES FOR EACH TEAM ---

  function buildTrend(teamId) {
    const timestamps = [
      ...behaviorEvents.filter((e) => e.team_id === teamId).map((e) => e.created_at),
      ...incidents.filter((e) => e.team_id === teamId).map((e) => e.created_at),
      ...refFeedback.filter((e) => e.team_id === teamId).map((e) => e.created_at)
    ]
      .map((t) => new Date(t))
      .sort((a, b) => a - b);

    if (timestamps.length === 0) return [];

    const points = timestamps.map((date) => ({
      date,
      shs: calculateSHSForTeam(teamId, date)
    }));

    return points;
  }

  // --- SVG LINE GENERATOR ---

  function TrendSVG({ points }) {
    if (!points || points.length === 0) {
      return <p>No trend data available.</p>;
    }

    const width = 300;
    const height = 120;
    const padding = 20;

    const minX = points[0].date.getTime();
    const maxX = points[points.length - 1].date.getTime();

    const scaleX = (t) =>
      padding +
      ((t - minX) / (maxX - minX || 1)) * (width - padding * 2);

    const scaleY = (v) =>
      height - padding - (v / 100) * (height - padding * 2);

    const path = points
      .map((p, idx) => {
        const x = scaleX(p.date.getTime());
        const y = scaleY(p.shs);
        return `${idx === 0 ? "M" : "L"} ${x},${y}`;
      })
      .join(" ");

    return (
      <svg width={width} height={height} style={{ border: "1px solid #ddd" }}>
        <path d={path} stroke="#2563eb" strokeWidth="2" fill="none" />
      </svg>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>SHS Trend Graphs</h1>
      <p>Sideline Health Score trends over time for all teams.</p>

      <hr style={{ margin: "20px 0" }} />

      {teams.length === 0 ? (
        <p>No teams found.</p>
      ) : (
        <ul>
          {teams.map((team) => {
            const trend = buildTrend(team.id);

            return (
              <li key={team.id} style={{ marginBottom: 40 }}>
                <Link
                  to={`/teams/${team.id}`}
                  style={{ color: "#2563eb", textDecoration: "none" }}
                >
                  <strong>{team.name}</strong>
                </Link>

                <div style={{ marginTop: 10 }}>
                  <TrendSVG points={trend} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
