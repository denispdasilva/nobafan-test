import { supabase } from "./supabaseClient";

/**
 * Insert a new nudge into the database.
 *
 * @param {Object} params
 * @param {string} params.title - Short title for the nudge.
 * @param {string} params.message - Full message body.
 * @param {"info"|"warning"|"critical"} params.severity - Severity level.
 * @param {"director"|"coach"|"referee"} params.role - Target role.
 * @param {string|null} [params.teamId] - Optional team UUID.
 *
 * @returns {Promise<{ data: any, error: any }>}
 */
export async function insertNudge({
  title,
  message,
  severity = "info",
  role = "coach",
  teamId = null,
}) {
  const { data, error } = await supabase.from("nudges").insert({
    title,
    message,
    severity,
    role,
    team_id: teamId, // UUID or null
    read: false,
  });

  return { data, error };
}
