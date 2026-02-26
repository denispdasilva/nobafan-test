import { supabase } from "./supabaseClient";

export default function Auth({ onAuth }) {
  const loginAs = async (email) => {
    try {
      // Clear any existing session
      await supabase.auth.signOut();
      localStorage.clear();
    } catch {}

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: "debug-password"
    });

    // 🔍 DIAGNOSTIC LOG — THIS IS THE KEY TEST
    console.log("LOGIN RESULT:", { data, error });

    if (error) {
      console.error("Login error:", error);
      alert("Login failed. Make sure this debug user exists in Supabase Auth.");
      return;
    }

    // Successful login → trigger redirect
    // IMPORTANT: App.js expects onAuth() with NO arguments
    onAuth();
  };

  return (
    <div style={{ padding: 20, maxWidth: 400, margin: "0 auto" }}>
      <h1>Debug Login</h1>

      <button style={btn} onClick={() => loginAs("director@debug.local")}>
        Login as Director
      </button>

      <button style={btn} onClick={() => loginAs("coach@debug.local")}>
        Login as Coach
      </button>

      <button style={btn} onClick={() => loginAs("referee@debug.local")}>
        Login as Referee
      </button>

      <button style={btn} onClick={() => loginAs("parent1@debug.local")}>
        Login as Parent 1
      </button>
    </div>
  );
}

const btn = {
  width: "100%",
  padding: 12,
  marginTop: 12,
  background: "#2563eb",
  color: "white",
  border: "none",
  borderRadius: 6,
  cursor: "pointer"
};
