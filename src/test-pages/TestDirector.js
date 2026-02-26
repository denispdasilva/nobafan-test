import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import {
  MOCK_TEAMS,
  MOCK_EVENTS,
  MOCK_PARENT_TRAINING,
  MOCK_REFEREE_FEEDBACK,
} from "./testData";
import "./TestPages.css";

function TestNav() {
  const loc = useLocation();
  const isActive = (p) => loc.pathname === p;
  return (
    <nav className="test-nav">
      <Link className="nav-brand" to="/test">NOBAFAN</Link>
      <Link className={isActive("/test/director") ? "active" : ""} to="/test/director">Dashboard</Link>
      <Link to="/test">All Roles</Link>
      <span className="test-badge">Director — Test Mode</span>
    </nav>
  );
}

export default function TestDirector() {
  const teams = MOCK_TEAMS;
  const events = MOCK_EVENTS;
  const parentTraining = MOCK_PARENT_TRAINING;
  const refereeFeedback = MOCK_REFEREE_FEEDBACK;

  const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

  const computeSHS = (teamId) => {
    const te = events.filter((e) => e.team_id === teamId);
    const positive = te.filter((e) => e.event_type === "positive").length;
    const negative = te.filter((e) => e.event_type === "negative").length;
    const incidents = te.filter((e) => e.event_type === "incident").length;
    return clamp(70 + positive * 5 - negative * 5 - incidents * 3, 0, 100);
  };

  const computeTrend = (teamId) => {
    const te = events.filter((e) => e.team_id === teamId);
    if (te.length < 2) return "→";
    const positive = te.filter((e) => e.event_type === "positive").length;
    const negative = te.filter((e) => e.event_type === "negative").length;
    if (positive > negative) return "▲";
    if (negative > positive) return "▼";
    return "→";
  };

  const computeBehaviorPercent = (teamId) => {
    const te = events.filter((e) => e.team_id === teamId);
    if (te.length === 0) return 0;
    const positive = te.filter((e) => e.event_type === "positive").length;
    return Math.round((positive / te.length) * 100);
  };

  const computeIncidentPercent = (teamId) => {
    const te = events.filter((e) => e.team_id === teamId);
    if (te.length === 0) return 0;
    const incidents = te.filter((e) => e.event_type === "incident").length;
    return Math.round((incidents / te.length) * 100);
  };

  const computeParentTrainingPct = (teamId) => {
    const tt = parentTraining.filter((p) => p.team_id === teamId);
    if (tt.length === 0) return 0;
    const completed = tt.filter((p) => p.completed).length;
    return Math.round((completed / tt.length) * 100);
  };

  const computeRefereeRating = (teamId) => {
    const tf = refereeFeedback.filter((r) => r.team_id === teamId);
    if (tf.length === 0) return null;
    const avg = tf.reduce((sum, r) => sum + r.rating, 0) / tf.length;
    return avg.toFixed(1);
  };

  const shsColor = (shs) => {
    if (shs >= 80) return "shs-green";
    if (shs >= 60) return "shs-blue";
    if (shs >= 40) return "shs-yellow";
    return "shs-red";
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const kpiData = useMemo(() => {
    const shsValues = teams.map((t) => computeSHS(t.id));
    const avgSHS = Math.round(shsValues.reduce((s, v) => s + v, 0) / shsValues.length);

    const allCompleted = parentTraining.filter((p) => p.completed).length;
    const trainingPct = Math.round((allCompleted / parentTraining.length) * 100);

    const avgRef = refereeFeedback.reduce((s, r) => s + r.rating, 0) / refereeFeedback.length;

    const sparkline = events
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      .map((e, i) => ({ index: i, value: computeSHS(e.team_id) }));

    return { avgSHS, totalTeams: teams.length, trainingPct, avgRef: avgRef.toFixed(1), sparkline };
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const groupedTeams = useMemo(() => {
    const groups = {};
    teams.forEach((team) => {
      if (!groups[team.age_group]) groups[team.age_group] = [];
      groups[team.age_group].push(team);
    });
    return groups;
  }, []);

  return (
    <div className="test-layout">
      <TestNav />
      <div className="test-main">
        <div className="page-header">
          <h1>Director Dashboard</h1>
          <p>Club-wide Sideline Health Score overview for Northside FC — 2026 Season</p>
        </div>

        {/* KPI Cards */}
        <div className="kpi-row">
          <div className="kpi-card">
            <h3>Average SHS</h3>
            <div className="kpi-value">{kpiData.avgSHS}</div>
            <div style={{ height: 40 }}>
              <ResponsiveContainer width="100%" height={40}>
                <LineChart data={kpiData.sparkline}>
                  <Line type="monotone" dataKey="value" stroke="#4f46e5" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="kpi-card">
            <h3>Total Teams</h3>
            <div className="kpi-value">{kpiData.totalTeams}</div>
            <div className="kpi-sub">Across all age groups</div>
          </div>
          <div className="kpi-card">
            <h3>Parent Training</h3>
            <div className="kpi-value">{kpiData.trainingPct}%</div>
            <div className="kpi-sub">Overall completion rate</div>
          </div>
          <div className="kpi-card">
            <h3>Avg Referee Rating</h3>
            <div className="kpi-value">{kpiData.avgRef}</div>
            <div className="kpi-sub">Out of 5.0</div>
          </div>
        </div>

        {/* Team Tables by Age Group */}
        {Object.keys(groupedTeams).sort().map((ageGroup) => (
          <div key={ageGroup} className="section-group">
            <h2>{ageGroup}</h2>
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Team</th>
                    <th>SHS</th>
                    <th>Trend</th>
                    <th>Behavior %</th>
                    <th>Incident %</th>
                    <th>Parent Training</th>
                    <th>Referee Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {groupedTeams[ageGroup].map((team) => {
                    const shs = computeSHS(team.id);
                    return (
                      <tr key={team.id}>
                        <td style={{ fontWeight: 500 }}>{team.name}</td>
                        <td>
                          <span className={`shs-badge ${shsColor(shs)}`}>{shs}</span>
                        </td>
                        <td style={{ fontSize: 18 }}>{computeTrend(team.id)}</td>
                        <td>{computeBehaviorPercent(team.id)}%</td>
                        <td>{computeIncidentPercent(team.id)}%</td>
                        <td>{computeParentTrainingPct(team.id)}%</td>
                        <td>{computeRefereeRating(team.id) || "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
