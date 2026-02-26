// NavBar.js
import { Link, useLocation } from "react-router-dom";

export default function NavBar({ role, onLogout }) {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        gap: "20px",
        padding: "12px 24px",
        backgroundColor: "#ffffff",
        borderBottom: "1px solid #e5e7eb",
      }}
    >
      {/* DIRECTOR NAVIGATION */}
      {(role === "director" || role === "admin") && (
        <>
          <Link className={isActive("/director") ? "active" : ""} to="/director">
            Director Home
          </Link>

          <Link className={isActive("/club") ? "active" : ""} to="/club">
            Club
          </Link>

          <Link className={isActive("/alerts") ? "active" : ""} to="/alerts">
            Alerts
          </Link>

          <Link className={isActive("/trends") ? "active" : ""} to="/trends">
            Trends
          </Link>

          <Link
            className={isActive("/club-behavior") ? "active" : ""}
            to="/club-behavior"
          >
            Behavior
          </Link>

          <Link
            className={isActive("/club-incidents") ? "active" : ""}
            to="/club-incidents"
          >
            Incidents
          </Link>

          <Link
            className={isActive("/parent-training") ? "active" : ""}
            to="/parent-training"
          >
            Parent Training
          </Link>

          <Link className={isActive("/teams") ? "active" : ""} to="/teams">
            Teams
          </Link>

          {/* ⭐ ADMIN LINK AT THE END */}
          <Link className={isActive("/admin") ? "active" : ""} to="/admin">
            Admin
          </Link>
        </>
      )}

      {/* COACH NAVIGATION */}
      {role === "coach" && (
        <>
          <Link className={isActive("/coach") ? "active" : ""} to="/coach">
            Coach Home
          </Link>

          <Link
            className={isActive("/coach/training") ? "active" : ""}
            to="/coach/training"
          >
            Training
          </Link>

          <Link
            className={isActive("/coach/dashboard") ? "active" : ""}
            to="/coach/dashboard"
          >
            Dashboard
          </Link>

          <Link className={isActive("/teams") ? "active" : ""} to="/teams">
            Teams
          </Link>
        </>
      )}

      {/* PARENT NAVIGATION */}
      {role === "parent" && (
        <>
          <Link className={isActive("/parent") ? "active" : ""} to="/parent">
            Parent Home
          </Link>
        </>
      )}

      {/* REFEREE NAVIGATION */}
      {role === "referee" && (
        <>
          <Link className={isActive("/referee") ? "active" : ""} to="/referee">
            Referee Portal
          </Link>
        </>
      )}

      {/* LOGOUT BUTTON */}
      <button
        onClick={onLogout}
        style={{
          marginLeft: "auto",
          background: "#ef4444",
          color: "white",
          border: "none",
          padding: "6px 12px",
          borderRadius: "4px",
          cursor: "pointer",
        }}
      >
        Logout
      </button>
    </nav>
  );
}
