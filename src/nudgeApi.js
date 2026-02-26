import { supabase } from "./supabaseClient";

/**
 * Insert a new nudge
 * @param {string} teamId - UUID of the team
 * @param {string} userRole - "director" | "coach" | "referee"
 * @param {string} message - nudge message
 * @param {string} severity - "info" | "warning" | "critical"
 */
export async function insertNudge(teamId, userRole, message, severity = "info") {
  const { data, error } = await supabase
    .from("nudges")
    .insert([
      {
        team_id: teamId,
        user_role: userRole,
        message,
        severity
      }
    ])
    .select()
    .single();

  if (error) {
    console.error("Error inserting nudge:", error);
    throw error;
  }

  return data;
}

/**
 * Fetch nudges for a specific role
 * @param {string} userRole - "director" | "coach" | "referee"
 */
export async function getNudgesForRole(userRole) {
  const { data, error } = await supabase
    .from("nudges")
    .select("*")
    .eq("user_role", userRole)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching nudges:", error);
    throw error;
  }

  return data;
}

/**
 * Mark a nudge as read
 * @param {string} nudgeId - UUID of the nudge
 */
export async function markNudgeRead(nudgeId) {
  const { data, error } = await supabase
    .from("nudges")
    .update({ read_at: new Date().toISOString() })
    .eq("id", nudgeId)
    .select()
    .single();

  if (error) {
    console.error("Error marking nudge read:", error);
    throw error;
  }

  return data;
}
