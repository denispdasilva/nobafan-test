import { useState } from "react";

export default function DebugPanel({ debugRole, setDebugRole }) {
  const [open, setOpen] = useState(false);

  const panelStyle = {
    position: "fixed",
    bottom: 70,
    right: 20,
    background: "#ffffff",
    border: "1px solid #d1d5db",
    borderRadius: 8,
    padding: 16,
    width: 260,
    zIndex: 9999,
    boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
  };

  const buttonStyle = {
    width: "100%",
    padding: 8,
    marginBottom: 8,
    borderRadius: 6,
    border: "1px solid #d1d5db",
    cursor: "pointer",
    background: "#f9fafb",
    fontSize: "0.9rem",
    textAlign: "left",
  };

  const sectionTitleStyle = {
    fontSize: "0.8rem",
    fontWeight: 600,
    textTransform: "uppercase",
    color: "#6b7280",
    marginTop: 8,
    marginBottom: 4,
  };

  return (
    <>
      {/* Floating toggle button */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          position: "fixed",
          bottom: 20,
          right: 20,
          padding: "8px 14px",
          background: "#2563eb",
          color: "white",
          borderRadius: 999,
          border: "none",
          cursor: "pointer",
          zIndex: 10000,
          fontSize: "0.9rem",
        }}
      >
        {open ? "Close Debug" : "Debug"}
      </button>

      {open && (
        <div style={panelStyle}>
          <h3 style={{ marginTop: 0, marginBottom: 8, fontSize: "1rem" }}>
            Debug Panel
          </h3>
          <p
            style={{
              marginTop: 0,
              marginBottom: 12,
              fontSize: "0.8rem",
              color: "#6b7280",
            }}
          >
            Temporarily override the current role (in memory only).
          </p>

          {/* Director */}
          <div>
            <div style={sectionTitleStyle}>Club</div>
            <button
              style={buttonStyle}
              onClick={() => {
                setDebugRole("director");
                setOpen(false);
              }}
            >
              Director — full club view
            </button>
          </div>

          {/* Coach */}
          <div>
            <div style={sectionTitleStyle}>Coach</div>
            <button
              style={buttonStyle}
              onClick={() => {
                setDebugRole("coach");
                setOpen(false);
              }}
            >
              Coach — team & training
            </button>
          </div>

          {/* Referee */}
          <div>
            <div style={sectionTitleStyle}>Referee</div>
            <button
              style={buttonStyle}
              onClick={() => {
                setDebugRole("referee");
                setOpen(false);
              }}
            >
              Referee — field view
            </button>
          </div>

          {/* Parent */}
          <div>
            <div style={sectionTitleStyle}>Parent</div>
            <button
              style={buttonStyle}
              onClick={() => {
                setDebugRole("parent");
                setOpen(false);
              }}
            >
              Parent — required training
            </button>
          </div>

          {/* Reset */}
          <div>
            <div style={sectionTitleStyle}>Session</div>
            <button
              style={{
                ...buttonStyle,
                background: "#fef2f2",
                borderColor: "#fecaca",
                color: "#b91c1c",
              }}
              onClick={() => {
                setDebugRole(null);
                setOpen(false);
              }}
            >
              Reset override (use real role)
            </button>
          </div>

          {debugRole && (
            <p
              style={{
                marginTop: 8,
                fontSize: "0.75rem",
                color: "#4b5563",
              }}
            >
              Active override: <strong>{debugRole}</strong>
            </p>
          )}
        </div>
      )}
    </>
  );
}
