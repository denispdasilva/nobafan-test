import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { MOCK_TEAMS, MOCK_REFEREE_FEEDBACK } from "./testData";
import "./TestPages.css";

function TestNav() {
  const loc = useLocation();
  const isActive = (p) => loc.pathname === p;
  return (
    <nav className="test-nav">
      <Link className="nav-brand" to="/test">NOBAFAN</Link>
      <Link className={isActive("/test/referee") ? "active" : ""} to="/test/referee">Submit Feedback</Link>
      <Link to="/test">All Roles</Link>
      <span className="test-badge">Referee — Test Mode</span>
    </nav>
  );
}

function StarRating({ rating }) {
  return (
    <span className="star-rating">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`star ${i <= rating ? "filled" : ""}`}>&#9733;</span>
      ))}
    </span>
  );
}

export default function TestReferee() {
  const [selectedTeam, setSelectedTeam] = useState("");
  const [refereeName, setRefereeName] = useState("");
  const [rating, setRating] = useState(3);
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [feedbackList, setFeedbackList] = useState(MOCK_REFEREE_FEEDBACK);

  function handleSubmit(e) {
    e.preventDefault();
    if (!selectedTeam || !refereeName) return;

    setSubmitting(true);

    // Simulate submission delay
    setTimeout(() => {
      const newFeedback = {
        id: `rf-new-${Date.now()}`,
        team_id: selectedTeam,
        referee_name: refereeName,
        rating: Number(rating),
        notes,
        tags,
        created_at: new Date().toISOString(),
      };

      setFeedbackList([newFeedback, ...feedbackList]);
      setSubmitting(false);
      setSubmitted(true);

      // Reset form
      setSelectedTeam("");
      setRefereeName("");
      setRating(3);
      setNotes("");
      setTags("");

      // Clear success message after 4 seconds
      setTimeout(() => setSubmitted(false), 4000);
    }, 800);
  }

  const getTeamName = (teamId) => {
    const team = MOCK_TEAMS.find((t) => t.id === teamId);
    return team ? team.name : "Unknown";
  };

  return (
    <div className="test-layout">
      <TestNav />
      <div className="test-main" style={{ maxWidth: 700 }}>
        <div className="page-header">
          <h1>Referee Portal</h1>
          <p>Submit quick match feedback to help improve club culture.</p>
        </div>

        {submitted && (
          <div className="alert alert-success">
            Feedback submitted successfully! Thank you for your contribution.
          </div>
        )}

        {/* Feedback Form */}
        <div className="card">
          <h2>Submit Match Feedback</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Team</label>
              <select
                value={selectedTeam}
                onChange={(e) => setSelectedTeam(e.target.value)}
                required
              >
                <option value="">Select a team...</option>
                {MOCK_TEAMS.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name} ({team.age_group})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Your Name</label>
              <input
                type="text"
                value={refereeName}
                onChange={(e) => setRefereeName(e.target.value)}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="form-group">
              <label>Sideline Behavior Rating (1-5)</label>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                required
              >
                <option value={1}>1 — Very Poor</option>
                <option value={2}>2 — Poor</option>
                <option value={3}>3 — Neutral</option>
                <option value={4}>4 — Good</option>
                <option value={5}>5 — Excellent</option>
              </select>
            </div>

            <div className="form-group">
              <label>Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe the sideline behavior, interactions, or issues..."
                rows={4}
              />
            </div>

            <div className="form-group">
              <label>Tags (optional)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g., 'coach behavior', 'parent issue', 'positive'"
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Feedback"}
            </button>
          </form>
        </div>

        {/* Recent Submissions */}
        <div className="card">
          <h2>Recent Feedback ({feedbackList.length})</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Team</th>
                <th>Referee</th>
                <th>Rating</th>
                <th>Notes</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {feedbackList.slice(0, 10).map((fb) => (
                <tr key={fb.id}>
                  <td style={{ fontWeight: 500 }}>{getTeamName(fb.team_id)}</td>
                  <td>{fb.referee_name}</td>
                  <td><StarRating rating={fb.rating} /></td>
                  <td style={{ maxWidth: 200 }}>{fb.notes}</td>
                  <td style={{ color: "#6b7280", whiteSpace: "nowrap" }}>
                    {new Date(fb.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
