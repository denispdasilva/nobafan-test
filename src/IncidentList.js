// src/IncidentList.js
import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

// ⭐ Severity → icon + color mapping
const SEVERITY_MAP = {
  low:    { icon: "⚪", label: "Low Severity",    color: "#6b7280" },
  medium: { icon: "⚠️", label: "Medium Severity", color: "#d97706" },
  high:   { icon: "⛔", label: "High Severity",    color: "#dc2626" }
};

export default function IncidentList({ teamId }) {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadIncidents() {
    setLoading(true);

    const { data } = await supabase
      .from("incidents")
      .select("*")
      .eq("team_id", teamId);

    setIncidents(data || []);
    setLoading(false);
  }

  useEffect(() => {
    loadIncidents();
  }, [teamId]);

  if (loading) {
    return <p>Loading incidents…</p>;
  }

  return (
    <section style={{ marginBottom: 24 }}>
      <h3>Incident History</h3>

      {incidents.length === 0 ? (
        <p>No incidents reported.</p>
      ) : (
        <ul style={{ listStyle: "none", paddingLeft: 0 }}>
          {incidents
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .map((incident) => {
              const sev = SEVERITY_MAP[incident.severity] || SEVERITY_MAP.low;

              return (
                <li
                  key={incident.id}
                  style={{
                    marginBottom: 14,
                    padding: "10px 12px",
                    border: "1px solid #e5e7eb",
                    borderRadius: 6,
                    background: "white"
                  }}
                >
                  {/* First line: icon + severity label */}
                  <div
                    style={{
                      fontWeight: 600,
                      color: sev.color,
                      marginBottom: 4
                    }}
                  >
                    {sev.icon} {sev.label}
                  </div>

                  {/* Second line: notes */}
                  <div style={{ color: "#374151" }}>
                    {incident.notes?.trim() || <em>No notes provided</em>}
                  </div>
                </li>
              );
            })}
        </ul>
      )}
    </section>
  );
}
