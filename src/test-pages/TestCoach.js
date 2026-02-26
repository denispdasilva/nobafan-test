import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  MOCK_TEAMS,
  MOCK_EVENTS,
  MOCK_BEHAVIOR_EVENTS,
  MOCK_INCIDENTS,
  MOCK_REFEREE_FEEDBACK,
} from "./testData";
import "./TestPages.css";

function TestNav() {
  const loc = useLocation();
  const isActive = (p) => loc.pathname === p;
  return (
    <nav className="test-nav">
      <Link className="nav-brand" to="/test">NOBAFAN</Link>
      <Link className={isActive("/test/coach") ? "active" : ""} to="/test/coach">My Teams</Link>
      <Link to="/test">All Roles</Link>
      <span className="test-badge">Coach — Test Mode</span>
    </nav>
  );
}

function StarRating({ rating }) {
  return (
    <span className="star-rating">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`star ${i <= rating ? "filled" : ""}`}>&#9733;</span>
      ))}
    </span>
  );
}

export default function TestCoach() {
  // Coach is assigned to teams t1 and t3
  const coachTeamIds = ["t1", "t3"];
  const coachTeams = MOCK_TEAMS.filter((t) => coachTeamIds.includes(t.id));
  const [selectedTeamId, setSelectedTeamId] = useState(null);

  const selectedTeam = selectedTeamId ? MOCK_TEAMS.find((t) => t.id === selectedTeamId) : null;

  const computeTeamSHS = (teamId) => {
    const te = MOCK_EVENTS.filter((e) => e.team_id === teamId);
    const positive = te.filter((e) => e.event_type === "positive").length;
    const negative = te.filter((e) => e.event_type === "negative").length;
    const incidents = te.filter((e) => e.event_type === "incident").length;
    return Math.min(100, Math.max(0, 70 + positive * 5 - negative * 5 - incidents * 3));
  };

  const shsColor = (shs) => {
    if (shs >= 80) return "#10b981";
    if (shs >= 50) return "#f59e0b";
    return "#ef4444";
  };

  // Team detail view
  if (selectedTeam) {
    const teamBehavior = MOCK_BEHAVIOR_EVENTS.filter((e) => e.team_id === selectedTeamId);
    const teamIncidents = MOCK_INCIDENTS.filter((e) => e.team_id === selectedTeamId);
    const teamFeedback = MOCK_REFEREE_FEEDBACK.filter((r) => r.team_id === selectedTeamId);
    const behaviorScore = (() => {
      if (teamBehavior.length === 0) return 100;
      const total = teamBehavior.reduce((sum, e) => sum + (e.value || 0), 0);
      return Math.max(0, Math.min(100, 70 + total));
    })();

    const incidentScore = (() => {
      if (teamIncidents.length === 0) return 100;
      const total = teamIncidents.reduce((sum, i) => sum + (i.severity_value || 0), 0);
      return Math.max(0, Math.min(100, 100 - total));
    })();

    const refereeScore = (() => {
      if (teamFeedback.length === 0) return 100;
      const avg = teamFeedback.reduce((sum, r) => sum + (r.rating || 0), 0) / teamFeedback.length;
      return Math.round(avg * 20);
    })();

    const compositeSHS = Math.round((behaviorScore + incidentScore + refereeScore) / 3);

    return (
      <div className="test-layout">
        <TestNav />
        <div className="test-main">
          <button
            className="btn btn-primary"
            onClick={() => setSelectedTeamId(null)}
            style={{ marginBottom: 20 }}
          >
            &larr; Back to My Teams
          </button>

          <div className="page-header">
            <h1>{selectedTeam.name}</h1>
            <p>{selectedTeam.age_group} &middot; {selectedTeam.gender} &middot; {selectedTeam.season} Season</p>
          </div>

          {/* SHS Breakdown */}
          <div className="kpi-row">
            <div className="kpi-card">
              <h3>Composite SHS</h3>
              <div className="kpi-value" style={{ color: shsColor(compositeSHS) }}>{compositeSHS}</div>
            </div>
            <div className="kpi-card">
              <h3>Behavior Score</h3>
              <div className="kpi-value">{behaviorScore}</div>
            </div>
            <div className="kpi-card">
              <h3>Incident Score</h3>
              <div className="kpi-value">{incidentScore}</div>
            </div>
            <div className="kpi-card">
              <h3>Referee Score</h3>
              <div className="kpi-value">{refereeScore}</div>
            </div>
          </div>

          {/* Behavior Events */}
          <div className="card">
            <h2>Recent Behavior Events</h2>
            {teamBehavior.length === 0 ? (
              <p style={{ color: "#6b7280" }}>No behavior events logged yet.</p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Value</th>
                    <th>Notes</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {teamBehavior.map((event) => (
                    <tr key={event.id}>
                      <td>
                        <span className={`status-tag ${event.value > 0 ? "status-positive" : "status-negative"}`}>
                          {event.event_type}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: event.value > 0 ? "#16a34a" : "#dc2626" }}>
                        {event.value > 0 ? "+" : ""}{event.value}
                      </td>
                      <td>{event.notes}</td>
                      <td style={{ color: "#6b7280" }}>
                        {new Date(event.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Incidents */}
          <div className="card">
            <h2>Incidents</h2>
            {teamIncidents.length === 0 ? (
              <p style={{ color: "#6b7280" }}>No incidents logged.</p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Severity</th>
                    <th>Penalty</th>
                    <th>Notes</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {teamIncidents.map((inc) => (
                    <tr key={inc.id}>
                      <td>
                        <span className={`status-tag ${inc.severity === "Minor" ? "status-pending" : "status-negative"}`}>
                          {inc.severity}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: "#dc2626" }}>-{inc.severity_value}</td>
                      <td>{inc.notes}</td>
                      <td style={{ color: "#6b7280" }}>
                        {new Date(inc.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Referee Feedback */}
          <div className="card">
            <h2>Referee Feedback</h2>
            {teamFeedback.length === 0 ? (
              <p style={{ color: "#6b7280" }}>No referee feedback submitted yet.</p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Referee</th>
                    <th>Rating</th>
                    <th>Notes</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {teamFeedback.map((fb) => (
                    <tr key={fb.id}>
                      <td style={{ fontWeight: 500 }}>{fb.referee_name}</td>
                      <td><StarRating rating={fb.rating} /></td>
                      <td>{fb.notes}</td>
                      <td style={{ color: "#6b7280" }}>
                        {new Date(fb.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Team listing view
  return (
    <div className="test-layout">
      <TestNav />
      <div className="test-main">
        <div className="page-header">
          <h1>Coach Dashboard</h1>
          <p>Welcome, Coach Martinez. Here are your assigned teams.</p>
        </div>

        <div className="team-cards">
          {coachTeams.map((team) => {
            const shs = computeTeamSHS(team.id);
            return (
              <div
                key={team.id}
                className="team-card"
                onClick={() => setSelectedTeamId(team.id)}
              >
                <h3>{team.name}</h3>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 13, color: "#6b7280" }}>SHS:</span>
                  <span style={{ fontSize: 24, fontWeight: 700, color: shsColor(shs) }}>{shs}</span>
                </div>
                <div className="meta">
                  <p>Age Group: {team.age_group}</p>
                  <p>Season: {team.season}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card" style={{ marginTop: 24 }}>
          <h2>Quick Actions</h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button className="btn btn-primary" onClick={() => alert("This would open the behavior event form.")}>
              Log Behavior Event
            </button>
            <button className="btn btn-primary" style={{ background: "#dc2626" }} onClick={() => alert("This would open the incident form.")}>
              Report Incident
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
