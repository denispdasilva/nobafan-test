import { useState } from "react";
import { supabase } from "./supabaseClient";

export default function NudgeDebugPanel({ teams = [] }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [severity, setSeverity] = useState("info");
  const [targetTeam, setTargetTeam] = useState("");

  if (process.env.NODE_ENV !== "development") {
    return null; // Only show in dev
  }

  async function createNudge(role) {
    if (!message) return;

    await supabase.from("nudges").insert({
      title: `${role.toUpperCase()} TEST NUDGE`,
      message,
      severity,
      role,               // "director" | "coach" | "referee"
      team_id: targetTeam || null, // UUID or null
      read: false,
    });

    setMessage("");
  }

  return (
    <div
      style={{
        position: "fixed",
        bottom: 20,
        right: 20,
        zIndex: 9999,
      }}
    >
      {/* Toggle Button */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          padding: "10px 14px",
          backgroundColor: "#111827",
          color: "white",
          border: "none",
          borderRadius: 6,
          cursor: "pointer",
        }}
      >
        {open ? "Close Nudge Debug" : "Nudge Debug"}
      </button>

      {open && (
        <div
          style={{
            marginTop: 10,
            padding: 16,
            width: 300,
            background: "white",
            border: "1px solid #e5e7eb",
            borderRadius: 8,
            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
          }}
        >
          <h3 style={{ marginBottom: 10 }}>Create Test Nudge</h3>

          {/* Message */}
          <div style={{ marginBottom: 10 }}>
            <label style={{ display: "block", marginBottom: 4 }}>Message</label>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Test nudge message"
              style={{ width: "100%", padding: 8 }}
            />
          </div>

          {/* Severity */}
          <div style={{ marginBottom: 10 }}>
            <label style={{ display: "block", marginBottom: 4 }}>Severity</label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              style={{ width: "100%", padding: 8 }}
            >
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          {/* Team Target (optional) */}
          <div style={{ marginBottom: 10 }}>
            <label style={{ display: "block", marginBottom: 4 }}>
              Target Team (optional)
            </label>
            <select
              value={targetTeam}
              onChange={(e) => setTargetTeam(e.target.value)}
              style={{ width: "100%", padding: 8 }}
            >
              <option value="">None</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>

          {/* Buttons */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <button
              onClick={() => createNudge("director")}
              style={{
                padding: 8,
                backgroundColor: "#2563eb",
                color: "white",
                border: "none",
                borderRadius: 4,
                cursor: "pointer",
              }}
            >
              Director Nudge
            </button>

            <button
              onClick={() => createNudge("coach")}
              style={{
                padding: 8,
                backgroundColor: "#16a34a",
                color: "white",
                border: "none",
                borderRadius: 4,
                cursor: "pointer",
              }}
            >
              Coach Nudge
            </button>

            <button
              onClick={() => createNudge("referee")}
              style={{
                padding: 8,
                backgroundColor: "#d97706",
                color: "white",
                border: "none",
                borderRadius: 4,
                cursor: "pointer",
              }}
            >
              Referee Nudge
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
