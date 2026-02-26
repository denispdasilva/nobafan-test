import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

export default function ParentDashboard() {
  const [parent, setParent] = useState(null);
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadParent() {
      setLoading(true);

      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (!session?.user) {
        setLoading(false);
        return;
      }

      const metadata = session.user.user_metadata || {};
      const parentId = metadata.parent_id;
      const teamId = metadata.team_id;

      if (!parentId || !teamId) {
        setLoading(false);
        return;
      }

      const [{ data: parentData }, { data: teamData }] = await Promise.all([
        supabase.from("parents").select("*").eq("id", parentId).single(),
        supabase.from("teams").select("*").eq("id", teamId).single()
      ]);

      setParent(parentData || null);
      setTeam(teamData || null);
      setLoading(false);
    }

    loadParent();
  }, []);

  if (loading) {
    return <p style={{ padding: 20 }}>Loading parent dashboard…</p>;
  }

  if (!parent) {
    return (
      <div style={{ padding: 20 }}>
        <h2>No Parent Account Found</h2>
        <p>Please contact your club director.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Parent Dashboard</h1>
      <p style={{ color: "#6b7280" }}>
        Welcome, {parent.name}
      </p>

      {team && (
        <div style={{ marginTop: 20 }}>
          <h2>Your Child’s Team</h2>
          <p>
            <strong>{team.name}</strong>
          </p>
        </div>
      )}

      <div style={{ marginTop: 30 }}>
        <h2>Training Status</h2>
        <p>
          {parent.training_completed
            ? "You have completed the required parent training."
            : "You have not completed the required parent training yet."}
        </p>
      </div>
    </div>
  );
}
