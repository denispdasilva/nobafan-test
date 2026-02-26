import { Link, useLocation } from "react-router-dom";
import {
  MOCK_TEAMS,
  MOCK_EVENTS,
  MOCK_PLAYERS,
  MOCK_SCHEDULE,
  MOCK_REFEREE_FEEDBACK,
} from "./testData";
import "./TestPages.css";

function TestNav() {
  const loc = useLocation();
  const isActive = (p) => loc.pathname === p;
  return (
    <nav className="test-nav">
      <Link className="nav-brand" to="/test">NOBAFAN</Link>
      <Link className={isActive("/test/player") ? "active" : ""} to="/test/player">My Profile</Link>
      <Link to="/test">All Roles</Link>
      <span className="test-badge">Player — Test Mode</span>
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

export default function TestPlayer() {
  // Mock: Liam Johnson on Thunder U10 Boys
  const player = MOCK_PLAYERS[0];
  const team = MOCK_TEAMS.find((t) => t.id === player.team_id);
  const schedule = MOCK_SCHEDULE.filter((g) => g.team_id === player.team_id);

  // Team SHS
  const teamEvents = MOCK_EVENTS.filter((e) => e.team_id === player.team_id);
  const positive = teamEvents.filter((e) => e.event_type === "positive").length;
  const negative = teamEvents.filter((e) => e.event_type === "negative").length;
  const incidents = teamEvents.filter((e) => e.event_type === "incident").length;
  const shs = Math.min(100, Math.max(0, 70 + positive * 5 - negative * 5 - incidents * 3));

  const shsColor = (score) => {
    if (score >= 80) return "#10b981";
    if (score >= 60) return "#3b82f6";
    if (score >= 40) return "#f59e0b";
    return "#ef4444";
  };

  // Referee feedback for this team
  const teamFeedback = MOCK_REFEREE_FEEDBACK.filter((r) => r.team_id === player.team_id);
  const avgRating = teamFeedback.length > 0
    ? (teamFeedback.reduce((sum, r) => sum + r.rating, 0) / teamFeedback.length).toFixed(1)
    : "—";

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return {
      month: d.toLocaleString("default", { month: "short" }),
      day: d.getDate(),
      time: d.toLocaleString("default", { hour: "numeric", minute: "2-digit" }),
      weekday: d.toLocaleString("default", { weekday: "short" }),
    };
  };

  return (
    <div className="test-layout">
      <TestNav />
      <div className="test-main" style={{ maxWidth: 800 }}>
        <div className="page-header">
          <h1>Player Profile</h1>
          <p>Welcome, {player.name}</p>
        </div>

        {/* Player Info Card */}
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: "#4f46e5",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {player.jersey_number}
            </div>
            <div style={{ flex: 1 }}>
              <h2 style={{ margin: "0 0 4px", fontSize: 22 }}>{player.name}</h2>
              <div style={{ display: "flex", gap: 24, flexWrap: "wrap", marginTop: 8 }}>
                <div>
                  <div style={{ fontSize: 12, color: "#6b7280", textTransform: "uppercase" }}>Team</div>
                  <div style={{ fontWeight: 600 }}>{team?.name}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: "#6b7280", textTransform: "uppercase" }}>Position</div>
                  <div style={{ fontWeight: 600 }}>{player.position}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: "#6b7280", textTransform: "uppercase" }}>Age Group</div>
                  <div style={{ fontWeight: 600 }}>{player.age_group}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: "#6b7280", textTransform: "uppercase" }}>Jersey</div>
                  <div style={{ fontWeight: 600 }}>#{player.jersey_number}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Team Sideline Health */}
        <div className="kpi-row">
          <div className="kpi-card">
            <h3>Team SHS</h3>
            <div className="kpi-value" style={{ color: shsColor(shs) }}>{shs}</div>
            <div className="kpi-sub">Sideline Health Score</div>
          </div>
          <div className="kpi-card">
            <h3>Positive Events</h3>
            <div className="kpi-value" style={{ color: "#10b981" }}>{positive}</div>
            <div className="kpi-sub">This season</div>
          </div>
          <div className="kpi-card">
            <h3>Incidents</h3>
            <div className="kpi-value" style={{ color: incidents > 0 ? "#ef4444" : "#10b981" }}>{incidents}</div>
            <div className="kpi-sub">This season</div>
          </div>
          <div className="kpi-card">
            <h3>Referee Rating</h3>
            <div className="kpi-value">{avgRating}</div>
            <div className="kpi-sub">Average out of 5</div>
          </div>
        </div>

        {/* Upcoming Schedule */}
        <div className="card">
          <h2>Upcoming Schedule</h2>
          {schedule.length === 0 ? (
            <p style={{ color: "#6b7280" }}>No upcoming matches scheduled.</p>
          ) : (
            schedule.map((game) => {
              const d = formatDate(game.date);
              return (
                <div key={game.id} className="schedule-item">
                  <div className="schedule-date">
                    <div className="month">{d.month}</div>
                    <div className="day">{d.day}</div>
                  </div>
                  <div className="schedule-details">
                    <h4>vs {game.opponent}</h4>
                    <p>{d.weekday} at {d.time} &middot; {game.location}</p>
                    <p style={{ marginTop: 2 }}>
                      <span className="status-tag status-neutral">{game.type}</span>
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Recent Referee Feedback */}
        <div className="card">
          <h2>Team Sideline Feedback</h2>
          <p style={{ color: "#6b7280", fontSize: 14, margin: "0 0 16px" }}>
            How referees have rated your team's sideline environment.
          </p>
          {teamFeedback.length === 0 ? (
            <p style={{ color: "#6b7280" }}>No feedback yet.</p>
          ) : (
            teamFeedback.map((fb) => (
              <div
                key={fb.id}
                style={{
                  padding: "12px 0",
                  borderBottom: "1px solid #f3f4f6",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <StarRating rating={fb.rating} />
                    <span style={{ marginLeft: 8, fontSize: 13, color: "#6b7280" }}>
                      by {fb.referee_name}
                    </span>
                  </div>
                  <span style={{ fontSize: 13, color: "#9ca3af" }}>
                    {new Date(fb.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p style={{ margin: "6px 0 0", fontSize: 14, color: "#374151" }}>{fb.notes}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
