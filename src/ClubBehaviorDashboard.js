import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { Link } from "react-router-dom";

// Map numeric values to human-readable categories
function categorizeBehavior(value) {
  if (value <= -10) return { label: "Major Negative Event", severity: "critical" };
  if (value < 0) return { label: "Negative Event", severity: "warning" };
  if (value === 0) return { label: "Neutral Observation", severity: "neutral" };
  if (value >= 5) return { label: "Major Positive Event", severity: "positive" };
  return { label: "Positive Reinforcement", severity: "positive" };
}

// Badge styling
function severityBadge(severity) {
  const styles = {
    critical: { background: "#fee2e2", color: "#b91c1c" },
    warning: { background: "#fef3c7", color: "#b45309" },
    neutral: { background: "#e5e7eb", color: "#374151" },
    positive: { background: "#dcfce7", color: "#166534" },
  };
  return styles[severity] || styles.neutral;
}

export default function ClubBehaviorDashboard() {
  const [events, setEvents] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [teamFilter, setTeamFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");

  useEffect(() => {
    async function loadData() {
      setLoading(true);

      const { data: teamData } = await supabase
        .from("teams")
        .select("*")
        .order("name", { ascending: true });

      const { data: behaviorData } = await supabase
        .from("behavior_events")
        .select("*")
        .order("created_at", { ascending: false });

      setTeams(teamData || []);
      setEvents(behaviorData || []);
      setLoading(false);
    }

    loadData();
  }, []);

  if (loading) {
    return <p style={{ padding: 20 }}>Loading behavior…</p>;
  }

  // Filter logic
  const filteredEvents = events.filter((event) => {
    const { severity } = categorizeBehavior(event.value);

    const teamMatch = teamFilter === "all" || event.team_id === teamFilter;
    const severityMatch = severityFilter === "all" || severity === severityFilter;

    return teamMatch && severityMatch;
  });

  // Helper to get team name
  function teamName(teamId) {
    return teams.find((t) => t.id === teamId)?.name || "Unknown team";
  }

  // Action button handlers
  async function sendNudge(event) {
    await supabase.from("nudges").insert({
      team_id: event.team_id,
      message: `Director flagged a behavior event: "${event.notes || event.event_type}"`,
      severity: "warning",
      role: "coach",
    });
    alert("Nudge sent to coach.");
  }

  async function flagFollowUp(event) {
    await supabase.from("alerts").insert({
      team_id: event.team_id,
      type: "behavior",
      severity: "warning",
      message: `Follow-up required for behavior event: "${event.notes || event.event_type}"`,
      auto_generated: false,
    });
    alert("Event flagged for follow-up.");
  }

  async function markReviewed(eventId) {
    await supabase
      .from("behavior_events")
      .update({ reviewed: true })
      .eq("id", eventId);

    setEvents((prev) =>
      prev.map((e) => (e.id === eventId ? { ...e, reviewed: true } : e))
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Club Behavior</h1>
      <p style={{ color: "#6b7280" }}>
        All logged sideline behavior events across the club, with context and actions.
      </p>

      {/* Filters */}
      <div
        style={{
          display: "flex",
          gap: 20,
          marginTop: 20,
          marginBottom: 20,
        }}
      >
        <div>
          <label>Filter by Team:</label>
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            style={{ marginLeft: 10 }}
          >
            <option value="all">All Teams</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Filter by Severity:</label>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            style={{ marginLeft: 10 }}
          >
            <option value="all">All</option>
            <option value="critical">Critical</option>
            <option value="warning">Warning</option>
            <option value="neutral">Neutral</option>
            <option value="positive">Positive</option>
          </select>
        </div>
      </div>

      {/* Event List */}
      {filteredEvents.length === 0 ? (
        <p>No behavior events match your filters.</p>
      ) : (
        filteredEvents.map((event) => {
          const { label, severity } = categorizeBehavior(event.value);

          return (
            <div
              key={event.id}
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: 8,
                padding: 16,
                marginBottom: 16,
                background: "#ffffff",
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                <strong>{teamName(event.team_id)}</strong>

                <span
                  style={{
                    padding: "4px 8px",
                    borderRadius: 6,
                    fontSize: "0.8rem",
                    fontWeight: "bold",
                    ...severityBadge(severity),
                  }}
                >
                  {label}
                </span>
              </div>

              {/* Description */}
              <div style={{ marginBottom: 8 }}>
                {event.notes || event.event_type || "No description provided"}
              </div>

              {/* Metadata */}
              <small style={{ color: "#6b7280" }}>
                {new Date(event.created_at).toLocaleString()}
              </small>

              {/* Actions */}
              <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
                <button
                  onClick={() => sendNudge(event)}
                  style={{
                    padding: "6px 10px",
                    background: "#2563eb",
                    color: "white",
                    border: "none",
                    borderRadius: 6,
                    cursor: "pointer",
                  }}
                >
                  Send Nudge to Coach
                </button>

                <button
                  onClick={() => flagFollowUp(event)}
                  style={{
                    padding: "6px 10px",
                    background: "#f59e0b",
                    color: "white",
                    border: "none",
                    borderRadius: 6,
                    cursor: "pointer",
                  }}
                >
                  Flag for Follow‑Up
                </button>

                <button
                  onClick={() => markReviewed(event.id)}
                  style={{
                    padding: "6px 10px",
                    background: "#10b981",
                    color: "white",
                    border: "none",
                    borderRadius: 6,
                    cursor: "pointer",
                  }}
                >
                  Mark as Reviewed
                </button>
              </div>

              {/* Link */}
              <div style={{ marginTop: 8 }}>
                <Link to={`/teams/${event.team_id}`}>View team →</Link>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
