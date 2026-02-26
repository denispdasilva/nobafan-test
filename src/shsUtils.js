import { supabase } from "./supabaseClient";

// Core Sideline Health Score calculation
export function calculateSHS({
  behaviorScore,
  refereeScore,
  incidentScore,
  parentTrainingRate
}) {
  const safeBehavior = behaviorScore ?? 0;
  const safeReferee = refereeScore ?? 0;
  const safeIncident = incidentScore ?? 0;
  const safeTraining = parentTrainingRate ?? 0;

  const weighted =
    safeBehavior * 0.40 +
    safeReferee * 0.25 +
    safeIncident * 0.20 +
    safeTraining * 0.15;

  return Math.round(weighted);
}

// Parent training completion rate for a given team
export async function getParentTrainingRate(teamId) {
  if (!teamId) return 0;

  const { data, error } = await supabase
    .from("parent_training")
    .select("completed")
    .eq("team_id", teamId);

  if (error || !data) return 0;

  const total = data.length;
  if (total === 0) return 0;

  const completed = data.filter((p) => p.completed).length;
  return Math.round((completed / total) * 100);
}
