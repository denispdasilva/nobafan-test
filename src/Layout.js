// Layout.js
import NavBar from "./NavBar";
import DebugPanel from "./DebugPanel";

export default function Layout({ user, role, onLogout, debugRole, setDebugRole, children }) {
      return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f3f4f6" }}>
      <NavBar role={role} onLogout={onLogout} />

      <main style={{ padding: "16px 24px" }}>
        {children}
      </main>

      <DebugPanel debugRole={debugRole} setDebugRole={setDebugRole} />
    </div>
  );
}
