import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

export function useTeams() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchTeams() {
      setLoading(true);

      const { data, error } = await supabase
        .from("teams")
        .select("*");

      if (error) {
        setError(error.message);
        setTeams([]);
      } else {
        setTeams(data);
      }

      setLoading(false);
    }

    fetchTeams();
  }, []);

  return { teams, loading, error };
}
