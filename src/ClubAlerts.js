import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { Link } from "react-router-dom";

export default function ClubAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAlerts() {
      setLoading(true);

      const { data, error } = await supabase
        .from("alerts")
        .select("*, teams(name)")
        .order("created_at", { ascending: false });

      if (!error) setAlerts(data || []);
      setLoading(false);
    }

    loadAlerts();
  }, []);

  if (loading) {
    return <p style={{ padding: 20 }}>Loading alerts…</p>;
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Club Alerts</h1>
      <p style={{ color: "#6b7280" }}>
        Auto-generated alerts from behavior events, incidents, referee feedback, and SHS changes.
      </p>

      {alerts.length === 0 && <p>No alerts yet.</p>}

      <div style={{ marginTop: 20 }}>
        {alerts.map((alert) => (
          <div
            key={alert.id}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: 8,
              padding: 12,
              marginBottom: 12,
              background:
                alert.severity === "critical"
                  ? "#fef2f2"
                  : alert.severity === "warning"
                  ? "#fffbeb"
                  : "#eff6ff",
            }}
          >
            <div style={{ marginBottom: 4 }}>
              <strong>{alert.type.toUpperCase()}</strong>{" "}
              {alert.teams?.name && <>· {alert.teams.name}</>}
            </div>
            <div style={{ marginBottom: 4 }}>{alert.message}</div>
            <small style={{ color: "#6b7280" }}>
              {new Date(alert.created_at).toLocaleString()}
            </small>
            {alert.team_id && (
              <div style={{ marginTop: 4 }}>
                <Link to={`/teams/${alert.team_id}`}>View team →</Link>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
