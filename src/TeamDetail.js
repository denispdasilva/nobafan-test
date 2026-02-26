import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "./supabaseClient";
import BehaviorEventForm from "./BehaviorEventForm";
import IncidentForm from "./IncidentForm";
import "./TeamDetail.css";

const TeamDetail = ({ user }) => {
  const { teamId } = useParams();
  const [team, setTeam] = useState(null);
  const [events, setEvents] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [parentTraining, setParentTraining] = useState([]);
  const [refereeFeedback, setRefereeFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  // SHS components (for display)
  const [behaviorScore, setBehaviorScore] = useState(0); // 0–100
  const [incidentScore, setIncidentScore] = useState(0); // 0–100
  const [parentTrainingScore, setParentTrainingScore] = useState(0); // 0–100
  const [refereeScore, setRefereeScore] = useState(0); // 0–100
  const [shs, setShs] = useState(0); // 0–100
  const [shsTier, setShsTier] = useState("");
  const [shsColor, setShsColor] = useState("gray");

  // Role helpers
  const isCoach = user?.role === "coach";
  const isDirector = user?.role === "director" || user?.role === "admin";

  useEffect(() => {
    if (teamId) {
      fetchAllData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId]);

  const fetchAllData = async () => {
    setLoading(true);

    const [
      teamRes,
      eventsRes,
      alertsRes,
      parentTrainingRes,
      refereeFeedbackRes,
    ] = await Promise.all([
      supabase.from("teams").select("*").eq("id", teamId).single(),

      supabase
        .from("sideline_events")
        .select("id, team_id, event_type, subtype, value, notes, created_at, created_by")
        .eq("team_id", teamId)
        .order("created_at", { ascending: false }),

      supabase
        .from("alerts")
        .select("id, message, created_at")
        .eq("team_id", teamId)
        .order("created_at", { ascending: false }),

      supabase
        .from("parent_training")
        .select("id, completed")
        .eq("team_id", teamId),

      supabase
        .from("referee_feedback")
        .select("id, team_id, referee_name, rating, notes, tags, created_at")
        .eq("team_id", teamId)
        .order("created_at", { ascending: false }),
    ]);

    setTeam(teamRes.data || null);
    setEvents(eventsRes.data || []);
    setAlerts(alertsRes.data || []);
    setParentTraining(parentTrainingRes.data || []);
    setRefereeFeedback(refereeFeedbackRes.data || []);

    computeSHS(eventsRes.data || [], parentTrainingRes.data || [], refereeFeedbackRes.data || []);

    setLoading(false);
  };

  // -----------------------------
  // SHS CALCULATION (0–100 MODEL)
  // -----------------------------
  const computeSHS = (events, parentTraining, refereeFeedback) => {
    // --- Behavior normalization ---
    const behaviorEvents = events.filter((e) => e.event_type === "behavior");

    const positiveBehavior = behaviorEvents
      .filter((e) => (e.value || 0) > 0)
      .reduce((sum, e) => sum + (e.value || 0), 0);

    const negativeBehavior = behaviorEvents
      .filter((e) => (e.value || 0) < 0)
      .reduce((sum, e) => sum + Math.abs(e.value || 0), 0);

    const behaviorRaw = positiveBehavior - negativeBehavior;

    const MAX_BEHAVIOR = 100; // tune as needed
    let behaviorPct =
      ((behaviorRaw + MAX_BEHAVIOR) / (2 * MAX_BEHAVIOR)) * 100;
    behaviorPct = Math.max(0, Math.min(100, behaviorPct));
    setBehaviorScore(Math.round(behaviorPct));

    // --- Incident normalization ---
    const incidentEvents = events.filter((e) => e.event_type === "incident");
    const incidentPoints = incidentEvents.reduce(
      (sum, e) => sum + Math.abs(e.value || 0),
      0
    );

    const MAX_INCIDENT = 100; // tune as needed
    let incidentPct =
      100 - Math.min(100, (incidentPoints / MAX_INCIDENT) * 100);
    incidentPct = Math.max(0, incidentPct);
    setIncidentScore(Math.round(incidentPct));

    // --- Parent training (0–100) ---
    const completed = parentTraining.filter((p) => p.completed).length;
    const totalParents = parentTraining.length;
    const parentPct =
      totalParents > 0 ? Math.round((completed / totalParents) * 100) : 0;
    setParentTrainingScore(parentPct);

    // --- Referee rating (0–100) ---
    const avgRefRating =
      refereeFeedback.length > 0
        ? refereeFeedback.reduce((sum, r) => sum + (r.rating || 0), 0) /
          refereeFeedback.length
        : 0;
    const refPct = Math.round(((avgRefRating || 0) / 5) * 100);
    setRefereeScore(refPct);

    // --- Final SHS (weighted 0–100) ---
    const finalScore =
      behaviorPct * 0.4 +
      incidentPct * 0.4 +
      parentPct * 0.1 +
      refPct * 0.1;

    const rounded = Math.round(finalScore);
    setShs(rounded);

    // --- Tier + color ---
    if (rounded >= 80) {
      setShsTier("Thriving");
      setShsColor("green");
    } else if (rounded >= 60) {
      setShsTier("Stable");
      setShsColor("goldenrod");
    } else if (rounded >= 40) {
      setShsTier("Watch");
      setShsColor("orange");
    } else {
      setShsTier("Critical");
      setShsColor("red");
    }
  };

  if (loading) {
    return <div className="team-detail-loading">Loading team data...</div>;
  }

  if (!team) {
    return <div className="team-detail-error">Team not found.</div>;
  }

  return (
    <div className="team-detail-container">
      <h1>{team.name}</h1>

      {/* ---------------------- */}
      {/* SHS SCORE DISPLAY */}
      {/* ---------------------- */}
      <div className="shs-card">
        <h2>Sideline Health Score</h2>
        <div className="shs-main-row">
          <div className="shs-value" style={{ color: shsColor }}>
            {shs}
          </div>
          <div className="shs-tier" style={{ color: shsColor }}>
            {shsTier}
          </div>
        </div>

        <div className="shs-breakdown">
          <p>
            <strong>Behavior Score:</strong> {behaviorScore} / 100
          </p>
          <p>
            <strong>Incident Score:</strong> {incidentScore} / 100
          </p>
          <p>
            <strong>Parent Training:</strong> {parentTrainingScore}%
          </p>
          <p>
            <strong>Referee Rating:</strong> {refereeScore} / 100
          </p>
        </div>
      </div>

      {/* ---------------------- */}
      {/* COACH ACTIONS */}
      {/* ---------------------- */}
      {isCoach && (
        <div className="coach-actions">
          <h3>Log an Event</h3>
          <BehaviorEventForm teamId={teamId} onSubmit={fetchAllData} />
          <IncidentForm teamId={teamId} onSubmit={fetchAllData} />
        </div>
      )}

      {/* ---------------------- */}
      {/* BEHAVIOR EVENTS */}
      {/* ---------------------- */}
      <div className="section-block">
        <h2>Positive Behavior Events</h2>
        {events.filter((e) => e.event_type === "behavior").length === 0 ? (
          <p>No behavior events logged yet.</p>
        ) : (
          <ul className="event-list">
            {events
              .filter((e) => e.event_type === "behavior")
              .map((e) => (
                <li key={e.id} className="event-item positive">
                  <strong>{e.subtype}</strong>{" "}
                  {e.value > 0 ? `(+${e.value})` : `(${e.value})`}
                  <div className="event-notes">{e.notes}</div>
                  <div className="event-date">
                    {new Date(e.created_at).toLocaleString()}
                  </div>
                </li>
              ))}
          </ul>
        )}
      </div>

      {/* ---------------------- */}
      {/* INCIDENTS */}
      {/* ---------------------- */}
      <div className="section-block">
        <h2>Incidents</h2>
        {events.filter((e) => e.event_type === "incident").length === 0 ? (
          <p>No incidents recorded.</p>
        ) : (
          <ul className="event-list">
            {events
              .filter((e) => e.event_type === "incident")
              .map((e) => (
                <li key={e.id} className="event-item negative">
                  <strong>{e.subtype}</strong> ({e.value})
                  <div className="event-notes">{e.notes}</div>
                  <div className="event-date">
                    {new Date(e.created_at).toLocaleString()}
                  </div>
                </li>
              ))}
          </ul>
        )}
      </div>

      {/* ---------------------- */}
      {/* ALERTS */}
      {/* ---------------------- */}
      <div className="section-block">
        <h2>Alerts</h2>
        {alerts.length === 0 ? (
          <p>No alerts for this team.</p>
        ) : (
          <ul className="alert-list">
            {alerts.map((a) => (
              <li key={a.id} className="alert-item">
                {a.message}
                <div className="alert-date">
                  {new Date(a.created_at).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ---------------------- */}
      {/* PARENT TRAINING */}
      {/* ---------------------- */}
      <div className="section-block">
        <h2>Parent Training</h2>
        <p>
          {parentTrainingScore}% of parents have completed training (
          {parentTraining.filter((p) => p.completed).length}/
          {parentTraining.length})
        </p>
      </div>

      {/* ---------------------- */}
      {/* REFEREE FEEDBACK */}
      {/* ---------------------- */}
      <div className="section-block">
        <h2>Referee Feedback</h2>
        {refereeFeedback.length === 0 ? (
          <p>No referee feedback submitted yet.</p>
        ) : (
          <ul className="referee-list">
            {refereeFeedback.map((r) => (
              <li key={r.id} className="referee-item">
                <strong>{r.referee_name}</strong> — Rating: {r.rating}
                {r.notes && <div className="ref-notes">{r.notes}</div>}
                {r.tags && r.tags.length > 0 && (
                  <div className="ref-tags">
                    <em>Tags:</em>{" "}
                    {Array.isArray(r.tags) ? r.tags.join(", ") : r.tags}
                  </div>
                )}
                <div className="ref-date">
                  {new Date(r.created_at).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default TeamDetail;
