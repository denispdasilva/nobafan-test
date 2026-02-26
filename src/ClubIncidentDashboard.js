import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { Link } from "react-router-dom";

export default function ClubIncidentDashboard() {
  const [incidents, setIncidents] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);

      const { data: teamData } = await supabase
        .from("teams")
        .select("*")
        .order("name", { ascending: true });

      const { data: incidentData } = await supabase
        .from("incidents")
        .select("*")
        .order("created_at", { ascending: false });

      setTeams(teamData || []);
      setIncidents(incidentData || []);
      setLoading(false);
    }

    loadData();
  }, []);

  if (loading) {
    return <p style={{ padding: 20 }}>Loading incidents…</p>;
  }

  function teamName(teamId) {
    return teams.find((t) => t.id === teamId)?.name || "Unknown team";
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Club Incidents</h1>
      <p style={{ color: "#6b7280" }}>
        All reported incidents across the club.
      </p>

      {incidents.length === 0 && <p>No incidents logged yet.</p>}

      <div style={{ marginTop: 20 }}>
        {incidents.map((incident) => (
          <div
            key={incident.id}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: 8,
              padding: 12,
              marginBottom: 12,
              background: "#fef2f2",
            }}
          >
            <div style={{ marginBottom: 4 }}>
              <strong>{teamName(incident.team_id)}</strong>
            </div>
            {incident.description && (
              <div style={{ marginBottom: 4 }}>{incident.description}</div>
            )}
            <small style={{ color: "#6b7280" }}>
              {new Date(incident.created_at).toLocaleString()}
            </small>
            <div style={{ marginTop: 4 }}>
              <Link to={`/teams/${incident.team_id}`}>View team →</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
