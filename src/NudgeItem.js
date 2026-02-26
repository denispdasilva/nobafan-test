import React from "react";

export default function NudgeItem({ nudge, onMarkRead }) {
  const { title, message, severity, read, created_at } = nudge;

  const severityColor = {
    info: "#2563eb",
    warning: "#d97706",
    critical: "#dc2626",
  }[severity] || "#374151";

  return (
    <div
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: 6,
        padding: 12,
        marginBottom: 12,
        backgroundColor: read ? "#f9fafb" : "#ffffff",
        boxShadow: read ? "none" : "0 1px 3px rgba(0,0,0,0.08)",
      }}
    >
      {/* Title */}
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <strong style={{ color: severityColor }}>{title}</strong>

        {!read && (
          <button
            onClick={onMarkRead}
            style={{
              background: severityColor,
              color: "white",
              border: "none",
              borderRadius: 4,
              padding: "4px 8px",
              cursor: "pointer",
              fontSize: "0.8rem",
            }}
          >
            Mark Read
          </button>
        )}
      </div>

      {/* Message */}
      <p style={{ marginTop: 6, marginBottom: 6 }}>{message}</p>

      {/* Timestamp */}
      <small style={{ color: "#6b7280" }}>
        {new Date(created_at).toLocaleString()}
      </small>
    </div>
  );
}
