import React from "react";
import NudgeList from "./NudgeList";

export default function NudgePanel({ userRole, teamId = null }) {
  return (
    <div
      style={{
        marginTop: 20,
        padding: 16,
        border: "1px solid #e5e7eb",
        borderRadius: 8,
        backgroundColor: "#f9fafb",
      }}
    >
      <h2 style={{ marginBottom: 12 }}>Nudges</h2>

      <NudgeList userRole={userRole} teamId={teamId} />
    </div>
  );
}
