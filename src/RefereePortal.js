import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

export default function RefereePortal() {
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState("");
  const [refereeName, setRefereeName] = useState("");
  const [rating, setRating] = useState(3);
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load teams for dropdown
  useEffect(() => {
    async function loadTeams() {
      setLoading(true);

      const { data } = await supabase
        .from("teams")
        .select("*")
        .order("name", { ascending: true });

      setTeams(data || []);
      setLoading(false);
    }

    loadTeams();
  }, []);

  async function submitFeedback(e) {
    e.preventDefault();
    if (!selectedTeam || !refereeName || !rating) return;

    setSubmitting(true);

    await supabase.from("referee_feedback").insert({
      team_id: selectedTeam,     // UUID
      referee_name: refereeName,
      rating: Number(rating),
      notes,
      tags,
    });

    setSubmitting(false);
    setSubmitted(true);

    // Reset form
    setSelectedTeam("");
    setRefereeName("");
    setRating(3);
    setNotes("");
    setTags("");
  }

  if (loading) {
    return <p style={{ padding: 20 }}>Loading teams…</p>;
  }

  return (
    <div style={{ padding: 20, maxWidth: 500, margin: "0 auto" }}>
      <h1>Referee Portal</h1>
      <p>Submit quick match feedback to help improve club culture.</p>

      {submitted && (
        <div
          style={{
            background: "#d1fae5",
            padding: 12,
            borderRadius: 6,
            marginBottom: 20,
            color: "#065f46",
          }}
        >
          Feedback submitted successfully!
        </div>
      )}

      <form onSubmit={submitFeedback} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        
        {/* Team Selection */}
        <div>
          <label style={{ display: "block", marginBottom: 6 }}>Team</label>
          <select
            value={selectedTeam}
            onChange={(e) => setSelectedTeam(e.target.value)}
            style={{ width: "100%", padding: 8 }}
            required
          >
            <option value="">Select a team…</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </div>

        {/* Referee Name */}
        <div>
          <label style={{ display: "block", marginBottom: 6 }}>Your Name</label>
          <input
            type="text"
            value={refereeName}
            onChange={(e) => setRefereeName(e.target.value)}
            placeholder="Referee name"
            style={{ width: "100%", padding: 8 }}
            required
          />
        </div>

        {/* Rating */}
        <div>
          <label style={{ display: "block", marginBottom: 6 }}>Rating (1–5)</label>
          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            style={{ width: "100%", padding: 8 }}
            required
          >
            <option value={1}>1 — Very Poor</option>
            <option value={2}>2 — Poor</option>
            <option value={3}>3 — Neutral</option>
            <option value={4}>4 — Good</option>
            <option value={5}>5 — Excellent</option>
          </select>
        </div>

        {/* Notes */}
        <div>
          <label style={{ display: "block", marginBottom: 6 }}>Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe the sideline behavior, interactions, or issues…"
            rows={4}
            style={{ width: "100%", padding: 8 }}
          />
        </div>

        {/* Tags (optional) */}
        <div>
          <label style={{ display: "block", marginBottom: 6 }}>Tags (optional)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="e.g., 'coach behavior', 'parent issue', 'positive'"
            style={{ width: "100%", padding: 8 }}
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: "10px 16px",
            backgroundColor: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: 6,
            cursor: "pointer",
            fontSize: "1rem",
          }}
        >
          {submitting ? "Submitting…" : "Submit Feedback"}
        </button>
      </form>
    </div>
  );
}
