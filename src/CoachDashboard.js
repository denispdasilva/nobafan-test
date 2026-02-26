import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "./supabaseClient";

export default function CoachDashboard({ userRole, coachTeams = [] }) {
  const { teamId } = useParams(); // UUID string

  const [team, setTeam] = useState(null);
  const [behaviorEvents, setBehaviorEvents] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [refFeedback, setRefFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  const sessionReady =
    userRole !== null &&
    (userRole !== "coach" || coachTeams.length > 0);

  useEffect(() => {
    if (!sessionReady) return;

    async function loadData() {
      setLoading(true);

      // Load team
      const { data: teamData } = await supabase
        .from("teams")
        .select("*")
        .eq("id", teamId)
        .maybeSingle();

      setTeam(teamData);

      // Load behavior events
      const { data: behaviorData } = await supabase
        .from("behavior_events")
        .select("*")
        .eq("team_id", teamId)
        .order("created_at", { ascending: false });

      setBehaviorEvents(behaviorData || []);

      // Load incidents
      const { data: incidentData } = await supabase
        .from("incident_logs")
        .select("*")
        .eq("team_id", teamId)
        .order("created_at", { ascending: false });

      setIncidents(incidentData || []);

      // Load referee feedback
      const { data: refData } = await supabase
        .from("referee_feedback")
        .select("*")
        .eq("team_id", teamId)
        .order("created_at", { ascending: false });

      setRefFeedback(refData || []);

      setLoading(false);
    }

    loadData();
  }, [teamId, sessionReady]);

  if (!sessionReady) {
    return <p style={{ padding: 20 }}>Loading coach access…</p>;
  }

  const hasAccess =
    userRole === "director" ||
    (userRole === "coach" && coachTeams.includes(teamId));

  if (!hasAccess) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Access Restricted</h2>
        <p>You are not assigned to this team.</p>
        <Link to="/coach">Return to Coach Home →</Link>
      </div>
    );
  }

  if (loading) {
    return <p style={{ padding: 20 }}>Loading dashboard…</p>;
  }

  if (!team) {
    return <p style={{ padding: 20 }}>Team not found.</p>;
  }

  // --- SCORING LOGIC (matches DirectorDashboard) ---

  const behaviorScore = (() => {
    if (behaviorEvents.length === 0) return 100;
    const total = behaviorEvents.reduce((sum, e) => sum + (e.value || 0), 0);
    return Math.max(0, Math.min(100, 100 - total));
  })();

  const incidentScore = (() => {
    if (incidents.length === 0) return 100;
    const total = incidents.reduce((sum, i) => sum + (i.severity_value || 0), 0);
    return Math.max(0, Math.min(100, 100 - total));
  })();

  const refereeScore = (() => {
    if (refFeedback.length === 0) return 100;
    const avg =
      refFeedback.reduce((sum, r) => sum + (r.rating || 0), 0) /
      refFeedback.length;
    return Math.round(avg * 20); // convert 1–5 to 20–100
  })();

  const SHS = Math.round(
    (behaviorScore + incidentScore + refereeScore) / 3
  );

  return (
    <div style={{ padding: 20 }}>
      <button onClick={() => window.history.back()} style={{ marginBottom: 20 }}>
        ← Back
      </button>

      <h1>Coach Dashboard</h1>
      <h2>{team.name}</h2>

      <div style={{ marginTop: 20 }}>
        <h3>Sideline Health Score (SHS)</h3>
        <p style={{ fontSize: "2rem", fontWeight: "bold" }}>{SHS}</p>

        <ul>
          <li><strong>Behavior Score:</strong> {behaviorScore}</li>
          <li><strong>Incident Score:</strong> {incidentScore}</li>
          <li><strong>Referee Score:</strong> {refereeScore}</li>
        </ul>
      </div>

      <hr style={{ margin: "30px 0" }} />

      <h2>Recent Behavior Events</h2>
      {behaviorEvents.length === 0 ? (
        <p>No behavior events logged yet.</p>
      ) : (
        <ul>
          {behaviorEvents.map((event) => (
            <li key={event.id} style={{ marginBottom: 10 }}>
              <strong>{event.event_type}</strong> ({event.value})<br />
              {event.notes || "No notes provided"}
            </li>
          ))}
        </ul>
      )}

      <h2>Recent Incidents</h2>
      {incidents.length === 0 ? (
        <p>No incidents logged yet.</p>
      ) : (
        <ul>
          {incidents.map((incident) => (
            <li key={incident.id} style={{ marginBottom: 10 }}>
              <strong>{incident.severity}</strong><br />
              {incident.notes || "No notes provided"}
            </li>
          ))}
        </ul>
      )}

      <h2>Referee Feedback</h2>
      {refFeedback.length === 0 ? (
        <p>No referee feedback submitted yet.</p>
      ) : (
        <ul>
          {refFeedback.map((fb) => (
            <li key={fb.id} style={{ marginBottom: 10 }}>
              <strong>Rating:</strong> {fb.rating}/5<br />
              {fb.notes || "No notes provided"}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
