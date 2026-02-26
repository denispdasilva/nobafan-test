import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  MOCK_TEAMS,
  MOCK_MODULES,
  MOCK_PARENT_MODULE_PROGRESS,
} from "./testData";
import "./TestPages.css";

function TestNav() {
  const loc = useLocation();
  const isActive = (p) => loc.pathname === p;
  return (
    <nav className="test-nav">
      <Link className="nav-brand" to="/test">NOBAFAN</Link>
      <Link className={isActive("/test/parent") ? "active" : ""} to="/test/parent">My Dashboard</Link>
      <Link to="/test">All Roles</Link>
      <span className="test-badge">Parent — Test Mode</span>
    </nav>
  );
}

function ProgressBar({ percent }) {
  const safe = Math.max(0, Math.min(100, percent || 0));
  return (
    <div className="progress-bar-container">
      <div className="progress-bar-fill" style={{ width: `${safe}%` }} />
    </div>
  );
}

export default function TestParent() {
  const [selectedSeason, setSelectedSeason] = useState("2026");
  const seasons = ["2026", "2025", "2024"];

  // Mock parent data
  const parent = { id: "p1", name: "Sarah Johnson", player_name: "Liam Johnson" };
  const team = MOCK_TEAMS.find((t) => t.id === "t1");

  // Modules for selected season
  const seasonModules = MOCK_MODULES.filter(
    (m) => !m.season || m.season === selectedSeason
  );

  // Training progress
  const training = MOCK_PARENT_MODULE_PROGRESS.filter(
    (t) => t.season === selectedSeason && t.parent_id === parent.id
  );

  const trainingForModule = (moduleId) =>
    training.find((t) => t.module_id === moduleId);

  const completedCount = seasonModules.filter((m) => {
    const record = trainingForModule(m.id);
    return record && record.completed;
  }).length;

  const overallPercent =
    seasonModules.length > 0
      ? Math.round((completedCount / seasonModules.length) * 100)
      : 0;

  return (
    <div className="test-layout">
      <TestNav />
      <div className="test-main" style={{ maxWidth: 700 }}>
        <div className="page-header">
          <h1>Parent Dashboard</h1>
          <p>Welcome, {parent.name}</p>
        </div>

        {/* Child & Team Info */}
        <div className="card">
          <h2>Your Child's Team</h2>
          <div style={{ display: "flex", gap: 32 }}>
            <div>
              <div style={{ fontSize: 13, color: "#6b7280" }}>Player</div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>{parent.player_name}</div>
            </div>
            <div>
              <div style={{ fontSize: 13, color: "#6b7280" }}>Team</div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>{team?.name || "—"}</div>
            </div>
            <div>
              <div style={{ fontSize: 13, color: "#6b7280" }}>Age Group</div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>{team?.age_group || "—"}</div>
            </div>
            <div>
              <div style={{ fontSize: 13, color: "#6b7280" }}>Season</div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>{team?.season || "—"}</div>
            </div>
          </div>
        </div>

        {/* Training Progress */}
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ margin: 0 }}>Required Training</h2>
            <div>
              <label style={{ fontSize: 13, color: "#6b7280", marginRight: 8 }}>Season:</label>
              <select
                value={selectedSeason}
                onChange={(e) => setSelectedSeason(e.target.value)}
                style={{
                  padding: "6px 10px",
                  borderRadius: 6,
                  border: "1px solid #d1d5db",
                  fontSize: 14,
                }}
              >
                {seasons.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <p style={{ color: "#6b7280", fontSize: 14, margin: "0 0 16px" }}>
            Complete the modules below to meet your club's requirements for the {selectedSeason} season.
          </p>

          {/* Overall progress */}
          <div
            style={{
              padding: 16,
              borderRadius: 8,
              border: "1px solid #e5e7eb",
              background: "#f9fafb",
              marginBottom: 20,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 14, color: "#4b5563" }}>Overall Progress</span>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{overallPercent}%</span>
            </div>
            <ProgressBar percent={overallPercent} />
            <div style={{ fontSize: 13, color: "#6b7280", marginTop: 8 }}>
              {completedCount} of {seasonModules.length} modules completed
            </div>
          </div>

          {/* Module List */}
          {seasonModules.length === 0 ? (
            <p style={{ color: "#6b7280" }}>
              No training modules are assigned for this season.
            </p>
          ) : (
            seasonModules.map((mod) => {
              const record = trainingForModule(mod.id);
              const isComplete = record && record.completed;

              return (
                <div
                  key={mod.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "14px 16px",
                    borderRadius: 8,
                    border: "1px solid #e5e7eb",
                    background: "#ffffff",
                    marginBottom: 10,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: 2 }}>{mod.name}</div>
                    <span className={`status-tag ${isComplete ? "status-complete" : "status-incomplete"}`}>
                      {isComplete ? "Complete" : "Incomplete"}
                    </span>
                  </div>
                  <div>
                    {isComplete ? (
                      <span style={{ fontSize: 13, color: "#16a34a", fontWeight: 500 }}>
                        Thank you
                      </span>
                    ) : (
                      <button
                        className="btn btn-primary"
                        onClick={() =>
                          alert("This would open the training module (link/iframe/LMS).")
                        }
                      >
                        {record ? "Resume" : "Start"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {/* Completion message */}
          {seasonModules.length > 0 && overallPercent === 100 && (
            <div className="alert alert-success" style={{ marginTop: 16 }}>
              You've completed all required training for the {selectedSeason} season.
              Thank you for supporting a positive club culture.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
