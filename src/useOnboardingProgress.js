// src/useOnboardingProgress.js
import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

export function useOnboardingProgress(clubId, directorId) {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!clubId || !directorId) return;

    const load = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from("club_onboarding")
        .select("*")
        .eq("club_id", clubId)
        .single();

      if (error && error.code === "PGRST116") {
        const { data: created, error: createError } = await supabase
          .from("club_onboarding")
          .insert({
            club_id: clubId,
            director_id: directorId,
          })
          .select("*")
          .single();

        if (!createError) setProgress(created);
      } else if (!error) {
        setProgress(data);
      }

      setLoading(false);
    };

    load();
  }, [clubId, directorId]);

  const updateStep = async (fields) => {
    if (!clubId) return;

    const { data, error } = await supabase
      .from("club_onboarding")
      .update({
        ...fields,
        updated_at: new Date().toISOString(),
      })
      .eq("club_id", clubId)
      .select("*")
      .single();

    if (!error) setProgress(data);
  };

  return { progress, loading, updateStep };
}
