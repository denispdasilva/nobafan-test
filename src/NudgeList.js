import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import NudgeItem from "./NudgeItem";

export default function NudgeList({ userRole, teamId = null }) {
  const [nudges, setNudges] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load nudges based on role
  useEffect(() => {
    async function loadNudges() {
      setLoading(true);

      let query = supabase
        .from("nudges")
        .select("*")
        .order("created_at", { ascending: false });

      // Directors see all nudges
      if (userRole === "coach" && teamId) {
        query = query.eq("team_id", teamId);
      }

      const { data } = await query;
      setNudges(data || []);
      setLoading(false);
    }

    loadNudges();
  }, [userRole, teamId]);

  async function markAsRead(nudgeId) {
    await supabase
      .from("nudges")
      .update({ read: true })
      .eq("id", nudgeId);

    setNudges((prev) =>
      prev.map((n) =>
        n.id === nudgeId ? { ...n, read: true } : n
      )
    );
  }

  if (loading) {
    return <p style={{ padding: 10 }}>Loading nudges…</p>;
  }

  if (nudges.length === 0) {
    return <p style={{ padding: 10 }}>No nudges available.</p>;
  }

  return (
    <div style={{ marginTop: 20 }}>
      {nudges.map((nudge) => (
        <NudgeItem
          key={nudge.id}
          nudge={nudge}
          onMarkRead={() => markAsRead(nudge.id)}
        />
      ))}
    </div>
  );
}
