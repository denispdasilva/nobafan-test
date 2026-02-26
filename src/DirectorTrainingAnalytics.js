// DIRECTOR TRAINING ANALYTICS PAGE
// --------------------------------
// Hybrid Style (C): Clean SaaS + High-Contrast Analytics

import { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabaseClient";

// Simple progress bar
function ProgressBar({ percent }) {
  const safe = Math.max(0, Math.min(100, percent || 0));
  return (
    <div
      style={{
        width: "100%",
        height: 8,
        background: "#e5e7eb",
        borderRadius: 999,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${safe}%`,
          height: "100%",
          background:
            safe >= 80 ? "#16a34a" : safe >= 50 ? "#f59e0b" : "#dc2626",
          transition: "width 0.2s ease",
        }}
      />
    </div>
  );
}

export default function DirectorTrainingAnalytics() {
  const [seasons] = useState(["2026", "2025", "2024"]);
  const [selectedSeason, setSelectedSeason] = useState("2026");

  const [teams, setTeams] = useState([]);
  const [parents, setParents] = useState([]);
  const [modules, setModules] = useState([]);
  const [training, setTraining] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load all data for the selected season
  useEffect(() => {
    async function loadData() {
      setLoading(true);

      const { data: teamData } = await supabase
        .from("teams")
        .select("*")
        .order("name", { ascending: true });

      const { data: parentData } = await supabase
        .from("parents")
        .select("*");

      const { data: moduleData } = await supabase
        .from("modules")
        .select("*")
        .order("name", { ascending: true });

      const { data: trainingData } = await supabase
        .from("parent_training")
        .select("*")
        .eq("season", selectedSeason);

      setTeams(teamData || []);
      setParents(parentData || []);
      setModules(moduleData || []);
      setTraining(trainingData || []);
      setLoading(false);
    }

    loadData();
  }, [selectedSeason]);

  // Helpers
  function modulesForSeason() {
    return modules.filter(
      (m) => !m.season || m.season === selectedSeason
    );
  }

  function trainingFor(parentId, teamId, moduleId) {
    return training.find(
      (t) =>
        t.parent_id === parentId &&
        t.team_id === teamId &&
        t.module_id === moduleId &&
        t.season === selectedSeason
    );
  }

  const seasonModules = modulesForSeason();

  // Club-wide summary
  const clubSummary = useMemo(() => {
    if (parents.length === 0 || seasonModules.length === 0) {
      return { completed: 0, total: 0, percent: 0 };
    }

    const totalSlots = parents.length * seasonModules.length;
    let completedSlots = 0;

    parents.forEach((p) => {
      seasonModules.forEach((m) => {
        const record = trainingFor(p.id, p.team_id, m.id);
        if (record && record.completed) completedSlots += 1;
      });
    });

    const percent = (completedSlots / totalSlots) * 100;
    return { completed: completedSlots, total: totalSlots, percent };
  }, [parents, seasonModules, training]);

  // Team completion
  function teamCompletion(teamId) {
    const teamParents = parents.filter((p) => p.team_id === teamId);
    if (teamParents.length === 0 || seasonModules.length === 0) {
      return { percent: 0 };
    }

    const totalSlots = teamParents.length * seasonModules.length;
    let completedSlots = 0;

    teamParents.forEach((p) => {
      seasonModules.forEach((m) => {
        const record = trainingFor(p.id, teamId, m.id);
        if (record && record.completed) completedSlots += 1;
      });
    });

    const percent = (completedSlots / totalSlots) * 100;
    return { percent };
  }

  // Module performance
  function moduleCompletion(moduleId) {
    if (parents.length === 0) return { percent: 0 };

    const totalSlots = parents.length;
    let completedSlots = 0;

    parents.forEach((p) => {
      const record = trainingFor(p.id, p.team_id, moduleId);
      if (record && record.completed) completedSlots += 1;
    });

    const percent = (completedSlots / totalSlots) * 100;
    return { percent };
  }

  // Teams needing attention (<50%)
  const teamsNeedingAttention = useMemo(() => {
    return teams
      .map((team) => {
        const { percent } = teamCompletion(team.id);
        return { team, percent };
      })
      .filter((t) => t.percent < 50);
  }, [teams, training, seasonModules]);

  // Module performance list
  const modulePerformance = useMemo(() => {
    return seasonModules.map((mod) => {
      const { percent } = moduleCompletion(mod.id);
      return { module: mod, percent };
    });
  }, [seasonModules, training, parents]);

  // Overdue parents
  const overdueParents = useMemo(() => {
    const rows = [];
    parents.forEach((p) => {
      const incomplete = seasonModules.some((m) => {
        const record = trainingFor(p.id, p.team_id, m.id);
        return !record || !record.completed;
      });
      if (incomplete) rows.push(p);
    });
    return rows;
  }, [parents, seasonModules, training]);

  if (loading) {
    return <p style={{ padding: 20 }}>Loading director analytics…</p>;
  }

  return (
    <div style={{ padding: 20 }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <div>
          <h1>Training Analytics</h1>
          <p style={{ color: "#6b7280" }}>
            Club‑wide view of parent training completion by team, module, and season.
          </p>
        </div>
        <div>
          <label
            style={{
              fontSize: "0.85rem",
              color: "#4b5563",
              marginRight: 8,
            }}
          >
            Season:
          </label>
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
          >
            {seasons.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        {/* Overall Completion */}
        <div
          style={{
            padding: 16,
            borderRadius: 8,
            border: "1px solid #e5e7eb",
            background: "#111827",
            color: "white",
          }}
        >
          <div style={{ fontSize: "0.9rem", opacity: 0.8 }}>
            Overall Completion
          </div>
          <div style={{ fontSize: "1.8rem", fontWeight: "bold" }}>
            {Math.round(clubSummary.percent)}%
          </div>
          <div style={{ marginTop: 8 }}>
            <ProgressBar percent={clubSummary.percent} />
          </div>
          <div style={{ fontSize: "0.8rem", marginTop: 8, opacity: 0.8 }}>
            {clubSummary.completed} of {clubSummary.total} training slots
            completed.
          </div>
        </div>

        {/* Teams Needing Attention */}
        <div
          style={{
            padding: 16,
            borderRadius: 8,
            border: "1px solid #e5e7eb",
            background: "#f9fafb",
          }}
        >
          <div style={{ fontSize: "0.9rem", color: "#4b5563" }}>
            Teams Needing Attention
          </div>
          <div style={{ fontSize: "1.8rem", fontWeight: "bold" }}>
            {teamsNeedingAttention.length}
          </div>
          <div style={{ fontSize: "0.8rem", color: "#6b7280", marginTop: 4 }}>
            Teams below 50% completion.
          </div>
        </div>

        {/* Overdue Parents */}
        <div
          style={{
            padding: 16,
            borderRadius: 8,
            border: "1px solid #e5e7eb",
            background: "#f9fafb",
          }}
        >
          <div style={{ fontSize: "0.9rem", color: "#4b5563" }}>
            Parents Overdue
          </div>
          <div style={{ fontSize: "1.8rem", fontWeight: "bold" }}>
            {overdueParents.length}
          </div>
          <div style={{ fontSize: "0.8rem", color: "#6b7280", marginTop: 4 }}>
            Parents with at least one incomplete module.
          </div>
        </div>
      </div>

      {/* Team × Module Heatmap */}
      <div
        style={{
          marginBottom: 24,
          padding: 16,
          borderRadius: 8,
          border: "1px solid #e5e7eb",
          background: "#ffffff",
        }}
      >
        <strong>Team Completion by Module</strong>
        {seasonModules.length === 0 ? (
          <p style={{ color: "#6b7280", marginTop: 8 }}>
            No modules configured for this season.
          </p>
        ) : (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: 8,
              fontSize: "0.85rem",
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: "left",
                    padding: "6px 4px",
                    borderBottom: "1px solid #e5e7eb",
                  }}
                >
                  Team
                </th>
                {seasonModules.map((mod) => (
                  <th
                    key={mod.id}
                    style={{
                      textAlign: "center",
                      padding: "6px 4px",
                      borderBottom: "1px solid #e5e7eb",
                    }}
                  >
                    {mod.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {teams.map((team) => {
                const teamParents = parents.filter(
                  (p) => p.team_id === team.id
                );
                return (
                  <tr key={team.id}>
                    <td
                      style={{
                        padding: "6px 4px",
                        borderBottom: "1px solid #f3f4f6",
                      }}
                    >
                      {team.name}
                    </td>
                    {seasonModules.map((mod) => {
                      if (teamParents.length === 0) {
                        return (
                          <td
                            key={mod.id}
                            style={{
                              textAlign: "center",
                              padding: "6px 4px",
                              borderBottom: "1px solid #f3f4f6",
                              color: "#9ca3af",
                            }}
                          >
                            —
                          </td>
                        );
                      }

                      const total = teamParents.length;
                      let completed = 0;
                      teamParents.forEach((p) => {
                        const record = trainingFor(p.id, team.id, mod.id);
                        if (record && record.completed) completed += 1;
                      });
                      const percent = (completed / total) * 100;

                      let bg = "#fee2e2";
                      if (percent >= 80) bg = "#dcfce7";
                      else if (percent >= 50) bg = "#fef3c7";

                      return (
                        <td
                          key={mod.id}
                          style={{
                            textAlign: "center",
                            padding: "6px 4px",
                            borderBottom: "1px solid #f3f4f6",
                          }}
                        >
                          <div
                            style={{
                              display: "inline-block",
                              minWidth: 40,
                              padding: "2px 6px",
                              borderRadius: 999,
                              background: bg,
                              fontSize: "0.75rem",
                            }}
                          >
                            {Math.round(percent)}%
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Module Performance */}
      <div
        style={{
          marginBottom: 24,
          padding: 16,
          borderRadius: 8,
          border: "1px solid #e5e7eb",
          background: "#ffffff",
        }}
      >
        <strong>Module Performance</strong>
        {modulePerformance.length === 0 ? (
          <p style={{ color: "#6b7280", marginTop: 8 }}>
            No modules configured for this season.
          </p>
        ) : (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: 8,
              fontSize: "0.85rem",
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: "left",
                    padding: "6px 4px",
                    borderBottom: "1px solid #e5e7eb",
                  }}
                >
                  Module
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "6px 4px",
                    borderBottom: "1px solid #e5e7eb",
                  }}
                >
                  Completion
                </th>
              </tr>
            </thead>
            <tbody>
              {modulePerformance.map(({ module, percent }) => (
                <tr key={module.id}>
                  <td
                    style={{
                      padding: "6px 4px",
                      borderBottom: "1px solid #f3f4f6",
                    }}
                  >
                    {module.name}
                  </td>
                  <td
                    style={{
                      padding: "6px 4px",
                      borderBottom: "1px solid #f3f4f6",
                    }}
                  >
                    <div style={{ width: 200 }}>
                      <ProgressBar percent={percent} />
                    </div>
                    <span
                      style={{
                        fontSize: "0.8rem",
                        color: "#4b5563",
                        marginLeft: 8,
                      }}
                    >
                      {Math.round(percent)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Overdue Parents */}
      <div
        style={{
          marginBottom: 24,
          padding: 16,
          borderRadius: 8,
          border: "1px solid #e5e7eb",
          background: "#ffffff",
        }}
      >
        <strong>Parents Needing Follow‑Up</strong>
        {overdueParents.length === 0 ? (
          <p style={{ color: "#6b7280", marginTop: 8 }}>
            All parents have completed required modules for this season.
          </p>
        ) : (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: 8,
              fontSize: "0.85rem",
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: "left",
                    padding: "6px 4px",
                    borderBottom: "1px solid #e5e7eb",
                  }}
                >
                  Parent
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "6px 4px",
                    borderBottom: "1px solid #e5e7eb",
                  }}
                >
                  Team
                </th>
              </tr>
            </thead>
            <tbody>
              {overdueParents.map((p) => {
                const team = teams.find((t) => t.id === p.team_id);
                return (
                  <tr key={p.id}>
                    <td
                      style={{
                        padding: "6px 4px",
                        borderBottom: "1px solid #f3f4f6",
                      }}
                    >
                      {p.name || "Unnamed Parent"}
                    </td>
                    <td
                      style={{
                        padding: "6px 4px",
                        borderBottom: "1px solid #f3f4f6",
                      }}
                    >
                      {team?.name || "Unknown team"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
