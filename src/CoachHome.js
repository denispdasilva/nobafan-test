import React, { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { Link } from "react-router-dom";

const CoachHome = ({ user }) => {
  const [teams, setTeams] = useState([]);
  const [events, setEvents] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  const coachTeams = user?.team_ids || []; // array of team IDs

  useEffect(() => {
    if (coachTeams.length > 0) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [coachTeams]);

  const loadData = async () => {
    setLoading(true);

    const [teamRes, eventRes] = await Promise.all([
      supabase.from("teams").select("*").in("id", coachTeams),
      supabase.from("sideline_events").select("*").in("team_id", coachTeams),
    ]);

    setTeams(teamRes.data || []);
    setEvents(eventRes.data || []);
    setLoading(false);
  };
  // --- SHS HELPERS ----------------------------------------------------

  const calculateTeamSHS = (teamId) => {
    const teamEvents = events.filter((e) => e.team_id === teamId);

    // Behavior (positive)
    const behavior = teamEvents
      .filter((e) => e.event_type === "behavior")
      .reduce((sum, e) => sum + (e.value || 0), 0);

    // Incidents (negative)
    const incidentPenalty = teamEvents
      .filter((e) => e.event_type === "incident")
      .reduce((sum, e) => sum + (e.value || 0), 0);

    // Parent training (optional)
    const parentTrainingScore = teamEvents
      .filter((e) => e.event_type === "parent_training")
      .reduce((sum, e) => sum + (e.value || 0), 0);

    // Referee feedback (optional)
    const refereeScore = teamEvents
      .filter((e) => e.event_type === "referee_feedback")
      .reduce((sum, e) => sum + (e.value || 0), 0);

    // Final SHS
    return behavior + parentTrainingScore + refereeScore - incidentPenalty;
  };

  const getTrendColor = (shs) => {
    if (shs >= 80) return "green";
    if (shs >= 50) return "orange";
    return "red";
  };
  if (loading) {
    return <div>Loading your teams...</div>;
  }

  return (
    <div className="coach-home-container">
      <h2>Your Teams</h2>

      {teams.length === 0 && (
        <p>You are not assigned to any teams yet.</p>
      )}

      <div className="team-list">
        {teams.map((team) => {
          const shs = calculateTeamSHS(team.id);
          const trendColor = getTrendColor(shs);

          return (
            <Link
              key={team.id}
              to={`/teams/${team.id}`}
              className="team-card"
            >
              <h3>{team.name}</h3>

              <div className="team-shs">
                <span className="shs-label">SHS:</span>
                <span className="shs-value" style={{ color: trendColor }}>
                  {shs}
                </span>
              </div>

              <div className="team-meta">
                <p>Age Group: {team.age_group}</p>
                <p>Season: {team.season}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CoachHome;
