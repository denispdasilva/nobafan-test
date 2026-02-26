import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

export default function ClubTrends() {
  const [teams, setTeams] = useState([]);
  const [behaviorEvents, setBehaviorEvents] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);

      const { data: teamData } = await supabase
        .from("teams")
        .select("*")
        .order("name", { ascending: true });

      const { data: behaviorData } = await supabase
        .from("behavior_events")
        .select("*");

      const { data: incidentData } = await supabase
        .from("incidents")
        .select("*");

      setTeams(teamData || []);
      setBehaviorEvents(behaviorData || []);
      setIncidents(incidentData || []);
      setLoading(false);
    }

    loadData();
  }, []);

  function computeSHS(teamId) {
    const teamBehaviors = behaviorEvents.filter((b) => b.team_id === teamId);
    const teamIncidents = incidents.filter((i) => i.team_id === teamId);

    const positive = teamBehaviors.filter((b) => b.value > 0).length;
    const negative = teamBehaviors.filter((b) => b.value < 0).length;
    const neutral = teamBehaviors.filter((b) => b.value === 0).length;

    const incidentPenalty = teamIncidents.length * 3;
    const rawScore = positive * 5 - negative * 5 - incidentPenalty;
    const normalized = Math.max(0, Math.min(100, 70 + rawScore));

    return { shs: normalized, positive, negative, neutral };
  }

  if (loading) {
    return <p style={{ padding: 20 }}>Loading trends…</p>;
  }

  const teamsWithScores = teams.map((team) => ({
    ...team,
    ...computeSHS(team.id),
  }));

  return (
    <div style={{ padding: 20 }}>
      <h1>Club Trends</h1>
      <p style={{ color: "#6b7280" }}>
        High-level SHS, behavior, and incident trends across all teams.
      </p>

      <div style={{ marginTop: 20 }}>
        {teamsWithScores.map((team) => (
          <div
            key={team.id}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: 8,
              padding: 12,
              marginBottom: 12,
            }}
          >
            <h3 style={{ marginTop: 0 }}>{team.name}</h3>
            <p>
              <strong>SHS:</strong> {team.shs}
            </p>
            <p>
              <strong>Behavior:</strong> {team.positive} positive,{" "}
              {team.negative} negative, {team.neutral} neutral
            </p>
            <p>
              <strong>Incidents:</strong>{" "}
              {incidents.filter((i) => i.team_id === team.id).length}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
