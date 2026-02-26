import { useState } from "react";
import { supabase } from "./supabaseClient";

export default function ParentTrainingForm({ parents = [], onUpdated }) {
  const [saving, setSaving] = useState(false);

  async function toggleTraining(parent) {
    setSaving(true);

    await supabase
      .from("parents")
      .update({ training_completed: !parent.training_completed })
      .eq("id", parent.id);

    setSaving(false);
    if (onUpdated) onUpdated();
  }

  return (
    <div
      style={{
        padding: 16,
        border: "1px solid #ddd",
        borderRadius: 8,
        background: "#fafafa",
        marginBottom: 24
      }}
    >
      <h3 style={{ marginTop: 0 }}>Parent Training Completion</h3>

      {parents.length === 0 && <p>No parents assigned to this team.</p>}

      {parents.map(parent => (
        <div
          key={parent.id}
          style={{
            display: "flex",
            alignItems: "center",
            padding: "8px 0",
            borderBottom: "1px solid #eee"
          }}
        >
          <div style={{ flex: 1 }}>
            <strong>{parent.name}</strong>
            <div style={{ fontSize: "0.85rem", color: "#666" }}>
              {parent.email}
            </div>
          </div>

          <button
            onClick={() => toggleTraining(parent)}
            disabled={saving}
            style={{
              padding: "6px 12px",
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
              background: parent.training_completed ? "green" : "crimson",
              color: "white",
              fontWeight: "bold"
            }}
          >
            {parent.training_completed ? "Completed" : "Not Completed"}
          </button>
        </div>
      ))}
    </div>
  );
}
