import { Link } from "react-router-dom";
import "./TestPages.css";

const roles = [
  {
    path: "/test/director",
    title: "Director",
    description: "Club-wide KPI dashboard with SHS scores, team tables, behavior and incident metrics across all age groups.",
    color: "#4f46e5",
  },
  {
    path: "/test/coach",
    title: "Coach",
    description: "Team-specific dashboard showing SHS, behavior events, incidents, and referee feedback for assigned teams.",
    color: "#059669",
  },
  {
    path: "/test/parent",
    title: "Parent",
    description: "Training progress tracker showing required modules, completion status, and child's team information.",
    color: "#d97706",
  },
  {
    path: "/test/player",
    title: "Player",
    description: "Player profile with team info, upcoming schedule, personal stats, and team sideline health score.",
    color: "#dc2626",
  },
  {
    path: "/test/referee",
    title: "Referee",
    description: "Match feedback portal to submit sideline behavior ratings, notes, and tags for teams.",
    color: "#7c3aed",
  },
];

export default function TestLanding() {
  return (
    <div className="test-layout">
      <nav className="test-nav">
        <span className="nav-brand">NOBAFAN</span>
        <span className="test-badge">Test Mode</span>
      </nav>

      <div className="test-main" style={{ maxWidth: 800 }}>
        <div className="page-header" style={{ textAlign: "center", marginBottom: 32 }}>
          <h1 style={{ fontSize: 28 }}>NOBAFAN Test Pages</h1>
          <p style={{ fontSize: 16 }}>
            Select a role below to view the test page. No login required.
          </p>
        </div>

        <div style={{ display: "grid", gap: 16 }}>
          {roles.map((role) => (
            <Link
              key={role.path}
              to={role.path}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                background: "#ffffff",
                borderRadius: 12,
                padding: "20px 24px",
                textDecoration: "none",
                color: "inherit",
                boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                borderLeft: `4px solid ${role.color}`,
                transition: "box-shadow 0.15s, transform 0.15s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.06)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: role.color,
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 18,
                  flexShrink: 0,
                }}
              >
                {role.title[0]}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 16, color: "#111827", marginBottom: 4 }}>
                  {role.title}
                </div>
                <div style={{ fontSize: 14, color: "#6b7280" }}>
                  {role.description}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
