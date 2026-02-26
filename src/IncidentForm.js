import React, { useState } from "react";
import { supabase } from "./supabaseClient";

const IncidentForm = ({ teamId, onSubmit }) => {
  const [severity, setSeverity] = useState("");
  const [value, setValue] = useState(0);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  // Auto-scoring presets for incidents
  const presets = {
    Minor: 10,
    Moderate: 20,
    Severe: 30,
    Ejection: 40,
  };

  const handleSeverityChange = (level) => {
    setSeverity(level);
    if (presets[level] !== undefined) {
      setValue(presets[level]);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!severity || value === 0) return;

    setLoading(true);

    const { error } = await supabase.from("sideline_events").insert([
      {
        team_id: teamId,
        event_type: "incident",
        subtype: severity,
        value,
        notes,
        created_by: "coach", // or user.id if passed in
      },
    ]);

    setLoading(false);

    if (error) {
      console.error("Error logging incident:", error);
      return;
    }

    // Reset form
    setSeverity("");
    setValue(0);
    setNotes("");

    // Refresh parent component
    if (onSubmit) onSubmit();
  };
  return (
    <form className="incident-form" onSubmit={handleSubmit}>
      <h4>Log Incident</h4>

      {/* Severity Dropdown */}
      <label>Severity</label>
      <select
        value={severity}
        onChange={(e) => handleSeverityChange(e.target.value)}
      >
        <option value="">Select severity...</option>
        {Object.keys(presets).map((level) => (
          <option key={level} value={level}>
            {level} (−{presets[level]})
          </option>
        ))}
      </select>

      {/* Notes */}
      <label>Notes (optional)</label>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Add context or details..."
      />

      {/* Submit */}
      <button type="submit" disabled={loading}>
        {loading ? "Saving..." : "Add Incident"}
      </button>
    </form>
  );
};

export default IncidentForm;
