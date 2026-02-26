import React, { useState } from "react";
import { supabase } from "./supabaseClient";

const BehaviorEventForm = ({ teamId, onSubmit }) => {
  const [subtype, setSubtype] = useState("");
  const [value, setValue] = useState(0);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  // Auto‑scoring presets for behavior events
  const presets = {
    "Positive Cheer": 5,
    "Sportsmanship": 10,
    "Team Support": 3,
    "Respectful Conduct": 7,
  };

  const handleSubtypeChange = (type) => {
    setSubtype(type);
    if (presets[type] !== undefined) {
      setValue(presets[type]);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subtype || value === 0) return;

    setLoading(true);

    const { error } = await supabase.from("sideline_events").insert([
      {
        team_id: teamId,
        event_type: "behavior",
        subtype,
        value,
        notes,
        created_by: "coach", // or user.id if you pass it in
      },
    ]);

    setLoading(false);

    if (error) {
      console.error("Error logging behavior event:", error);
      return;
    }

    // Reset form
    setSubtype("");
    setValue(0);
    setNotes("");

    // Refresh parent component
    if (onSubmit) onSubmit();
  };
  return (
    <form className="behavior-form" onSubmit={handleSubmit}>
      <h4>Log Positive Behavior</h4>

      {/* Subtype Dropdown */}
      <label>Behavior Type</label>
      <select
        value={subtype}
        onChange={(e) => handleSubtypeChange(e.target.value)}
      >
        <option value="">Select behavior...</option>
        {Object.keys(presets).map((key) => (
          <option key={key} value={key}>
            {key} (+{presets[key]})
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
        {loading ? "Saving..." : "Add Behavior Event"}
      </button>
    </form>
  );
};

export default BehaviorEventForm;
