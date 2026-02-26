import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabaseClient";

export default function Teams({ userRole, coachTeams = [] }) {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTeams() {
      setLoading(true);

      const { data } = await supabase
        .from("teams")
        .select("*")
        .order("name", { ascending: true });

      setTeams(data || []);
      setLoading(false);
    }

    loadTeams();
  }, []);

  if (loading) {
    return <p style={{ padding: 20 }}>Loading teams…</p>;
  }

  // ⭐ NEW: Filter teams for coaches
  const visibleTeams =
    userRole === "coach"
      ? teams.filter((team) => coachTeams.includes(team.id))
      : teams;

  return (
    <div style={{ padding: 20 }}>
      <h1>Teams</h1>
      <p>Select a team to view details.</p>

      {visibleTeams.length === 0 ? (
        <p>No teams found.</p>
      ) : (
        <ul>
          {visibleTeams.map((team) => {
            const isCoachTeam =
              userRole === "coach" && coachTeams.includes(team.id);

            return (
              <li key={team.id} style={{ marginBottom: 12 }}>
                <Link
                  to={`/teams/${team.id}`}
                  style={{
                    color: isCoachTeam ? "#16a34a" : "#2563eb",
                    textDecoration: "none",
                    fontWeight: isCoachTeam ? "bold" : "normal",
                  }}
                >
                  {team.name}
                </Link>

                {isCoachTeam && (
                  <span style={{ marginLeft: 8, color: "#16a34a" }}>
                    (Your Team)
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
