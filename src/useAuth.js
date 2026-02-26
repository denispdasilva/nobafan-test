// useAuth.js — Centralized Auth + Profile Loader
// ----------------------------------------------

import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

export function useAuth() {
  const [user, setUser] = useState(null);      // full profile (not just auth user)
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadProfile(authUser) {
      if (!authUser) {
        if (mounted) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      // Load profile from your "profiles" table
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .single();

      if (mounted) {
        if (error) {
          console.error("Error loading profile:", error);
          setUser(null);
        } else {
          setUser({
            ...authUser,
            ...profile, // includes role, team_id, parent_id
          });
        }
        setLoading(false);
      }
    }

    // Initial load
    supabase.auth.getUser().then(({ data }) => {
      loadProfile(data?.user || null);
    });

    // Listen for login/logout changes
    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_IN") {
          loadProfile(session.user);
        } else if (event === "SIGNED_OUT") {
          if (mounted) {
            setUser(null);
            setLoading(false);
          }
        }
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return { user, loading };
}
