import { Navigate } from "react-router-dom";

// roles: array of allowed roles, e.g. ["director"], ["coach"], ["parent"]
export default function RequireRole({ role, roles, children }) {
  if (!role) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(role)) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Access restricted</h2>
        <p style={{ color: "#6b7280" }}>
          You don’t have permission to view this page.
        </p>
      </div>
    );
  }

  return children;
}
