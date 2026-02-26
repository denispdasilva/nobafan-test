import { useEffect, useState } from "react";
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

export default function CoachTrainingView({ coachTeamId }) {
  const [seasons] = useState(["2026", "2025", "2024"]);
  const [selectedSeason, setSelectedSeason] = useState("2026");

  const [team, setTeam] = useState(null);
  const [parents, setParents] = useState([]);
  const [modules, setModules] = useState([]);
  const [training, setTraining] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedModuleId, setExpandedModuleId] = useState(null);

  useEffect(() => {
    async function loadData() {
      if (!coachTeamId) return;
      setLoading(true);

      const { data: teamData } = await supabase
        .from("teams")
        .select("*")
        .eq("id", coachTeamId)
        .single();

      const { data: parentData } = await supabase
        .from("parents")
        .select("*")
        .eq("team_id", coachTeamId);

      const { data: moduleData } = await supabase
        .from("modules")
        .select("*")
        .order("name", { ascending: true });

      const { data: trainingData } = await supabase
        .from("parent_training")
        .select("*")
        .eq("season", selectedSeason)
        .eq("team_id", coachTeamId);

      setTeam(teamData || null);
      setParents(parentData || []);
      setModules(moduleData || []);
      setTraining(trainingData || []);
      setLoading(false);
    }

    loadData();
  }, [coachTeamId, selectedSeason]);

  function modulesForSeason() {
    return modules.filter(
      (m) => !m.season || m.season === selectedSeason
    );
  }

  function trainingFor(parentId, moduleId) {
    return training.find(
      (t) =>
        t.parent_id === parentId &&
        t.module_id === moduleId &&
        t.season === selectedSeason
    );
  }

  function moduleCompletion(moduleId) {
    if (parents.length === 0) return { completed: 0, total: 0, percent: 0 };

    const total = parents.length;
    let completed = 0;

    parents.forEach((p) => {
      const record = trainingFor(p.id, moduleId);
      if (record && record.completed) completed += 1;
    });

    const percent = (completed / total) * 100;
    return { completed, total, percent };
  }

  function overallCompletion() {
    const seasonModules = modulesForSeason();
    if (parents.length === 0 || seasonModules.length === 0) {
      return { percent: 0 };
    }

    const totalSlots = parents.length * seasonModules.length;
    let completedSlots = 0;

    parents.forEach((p) => {
      seasonModules.forEach((m) => {
        const record = trainingFor(p.id, m.id);
        if (record && record.completed) completedSlots += 1;
      });
    });

    const percent = (completedSlots / totalSlots) * 100;
    return { percent };
  }

  async function markComplete(parent, moduleId) {
    const existing = trainingFor(parent.id, moduleId);

    if (existing) {
      const { data } = await supabase
        .from("parent_training")
        .update({ completed: true })
        .eq("id", existing.id)
        .select();

      if (data) {
        setTraining((prev) =>
          prev.map((t) => (t.id === existing.id ? data[0] : t))
        );
      }
    } else {
      const { data } = await supabase
        .from("parent_training")
        .insert({
          parent_id: parent.id,
          team_id: coachTeamId,
          module_id: moduleId,
          season: selectedSeason,
          completed: true,
        })
        .select();

      if (data) {
        setTraining((prev) => [...prev, data[0]]);
      }
    }
  }

  async function sendReminder(parent, moduleId) {
    await supabase.from("nudges").insert({
      team_id: coachTeamId,
      message: `Reminder: Parent training incomplete for ${parent.name || "parent"} on module ${moduleId}.`,
      severity: "warning",
      role: "parent",
    });

    alert("Reminder queued.");
  }

  async function sendReminderToAllIncomplete(moduleId) {
    const incompleteParents = parents.filter((p) => {
      const record = trainingFor(p.id, moduleId);
      return !record || !record.completed;
    });

    if (incompleteParents.length === 0) {
      alert("No incomplete parents for this module.");
      return;
    }

    const inserts = incompleteParents.map((parent) => ({
      team_id: coachTeamId,
      message: `Reminder: Parent training incomplete for ${parent.name || "parent"} on module ${moduleId}.`,
      severity: "warning",
      role: "parent",
    }));

    await supabase.from("nudges").insert(inserts);
    alert("Reminders queued for all incomplete parents.");
  }

  if (!coachTeamId) {
    return (
      <p style={{ padding: 20 }}>
        No team assigned to this coach view.
      </p>
    );
  }

  if (loading) {
    return <p style={{ padding: 20 }}>Loading team training…</p>;
  }

  const seasonModules = modulesForSeason();
  const overall = overallCompletion();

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
          <h1>Team Training</h1>
          <p style={{ color: "#6b7280" }}>
            View and manage parent training completion for your team.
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

      {/* Team header */}
      <div
        style={{
          marginBottom: 20,
          padding: 16,
          borderRadius: 8,
          border: "1px solid #e5e7eb",
          background: "#ffffff",
        }}
      >
        <div style={{ fontSize: "0.9rem", color: "#4b5563" }}>
          Team
        </div>
        <div style={{ fontSize: "1.4rem", fontWeight: "bold" }}>
          {team?.name || "Unknown team"}
        </div>
        <div style={{ marginTop: 8, width: 260 }}>
          <ProgressBar percent={overall.percent} />
        </div>
        <div style={{ fontSize: "0.85rem", color: "#6b7280", marginTop: 4 }}>
          Overall completion across all modules.
        </div>
      </div>

      {/* Modules */}
      {parents.length === 0 ? (
        <p style={{ color: "#6b7280" }}>
          No parents assigned to this team.
        </p>
      ) : seasonModules.length === 0 ? (
        <p style={{ color: "#6b7280" }}>
          No training modules configured for this season.
        </p>
      ) : (
        seasonModules.map((mod) => {
          const { completed, total, percent } = moduleCompletion(mod.id);
          const isExpanded = expandedModuleId === mod.id;

          const incompleteParents = parents.filter((p) => {
            const record = trainingFor(p.id, mod.id);
            return !record || !record.completed;
          });

          const completeParents = parents.filter((p) => {
            const record = trainingFor(p.id, mod.id);
            return record && record.completed;
          });

          return (
            <div
              key={mod.id}
              style={{
                borderRadius: 8,
                border: "1px solid #e5e7eb",
                background: "#ffffff",
                marginBottom: 12,
              }}
            >
              <button
                onClick={() =>
                  setExpandedModuleId(isExpanded ? null : mod.id)
                }
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: 12,
                  background: "transparent",
                  border: "none",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)",
                      transition: "transform 0.15s ease",
                    }}
                  >
                    ▶
                  </span>
                  <div>
                    <div style={{ fontWeight: 600 }}>{mod.name}</div>
                    <div
                      style={{
                        fontSize: "0.85rem",
                        color: "#6b7280",
                      }}
                    >
                      {total === 0
                        ? "No parents assigned"
                        : `${completed} of ${total} completed (${Math.round(
                            percent
                          )}%)`}
                    </div>
                  </div>
                </div>
                <div style={{ width: 160 }}>
                  <ProgressBar percent={percent} />
                </div>
              </button>

              {isExpanded && (
                <div
                  style={{
                    padding: 12,
                    borderTop: "1px solid #e5e7eb",
                    background: "#f9fafb",
                  }}
                >
                  {/* Module-level actions */}
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      marginBottom: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      onClick={() => sendReminderToAllIncomplete(mod.id)}
                      style={{
                        padding: "4px 8px",
                        background: "#2563eb",
                        color: "white",
                        border: "none",
                        borderRadius: 4,
                        cursor: "pointer",
                        fontSize: "0.85rem",
                      }}
                    >
                      Send Reminder to All Incomplete
                    </button>
                  </div>

                  {/* Incomplete */}
                  <div style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "0.9rem",
                        marginBottom: 4,
                      }}
                    >
                      Incomplete ({incompleteParents.length})
                    </div>
                    {incompleteParents.length === 0 ? (
                      <p
                        style={{
                          fontSize: "0.85rem",
                          color: "#6b7280",
                        }}
                      >
                        All parents have completed this module.
                      </p>
                    ) : (
                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          fontSize: "0.85rem",
                        }}
                      >
                        <tbody>
                          {incompleteParents.map((parent) => (
                            <tr key={parent.id}>
                              <td
                                style={{
                                  padding: "6px 4px",
                                  borderBottom: "1px solid #e5e7eb",
                                }}
                              >
                                {parent.name || "Unnamed Parent"}
                              </td>
                              <td
                                style={{
                                  padding: "6px 4px",
                                  borderBottom: "1px solid #e5e7eb",
                                  color: "#dc2626",
                                  fontWeight: 500,
                                }}
                              >
                                Incomplete
                              </td>
                              <td
                                style={{
                                  padding: "6px 4px",
                                  borderBottom: "1px solid #e5e7eb",
                                }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    gap: 6,
                                    flexWrap: "wrap",
                                  }}
                                >
                                  <button
                                    onClick={() =>
                                      markComplete(parent, mod.id)
                                    }
                                    style={{
                                      padding: "3px 8px",
                                      background: "#16a34a",
                                      color: "white",
                                      border: "none",
                                      borderRadius: 4,
                                      cursor: "pointer",
                                    }}
                                  >
                                    Mark Complete
                                  </button>
                                  <button
                                    onClick={() =>
                                      sendReminder(parent, mod.id)
                                    }
                                    style={{
                                      padding: "3px 8px",
                                      background: "#2563eb",
                                      color: "white",
                                      border: "none",
                                      borderRadius: 4,
                                      cursor: "pointer",
                                    }}
                                  >
                                    Send Reminder
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>

                  {/* Complete */}
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "0.9rem",
                        marginBottom: 4,
                      }}
                    >
                      Complete ({completeParents.length})
                    </div>
                    {completeParents.length === 0 ? (
                      <p
                        style={{
                          fontSize: "0.85rem",
                          color: "#6b7280",
                        }}
                      >
                        No parents have completed this module yet.
                      </p>
                    ) : (
                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          fontSize: "0.85rem",
                        }}
                      >
                        <tbody>
                          {completeParents.map((parent) => (
                            <tr key={parent.id}>
                              <td
                                style={{
                                  padding: "6px 4px",
                                  borderBottom: "1px solid #e5e7eb",
                                }}
                              >
                                {parent.name || "Unnamed Parent"}
                              </td>
                              <td
                                style={{
                                  padding: "6px 4px",
                                  borderBottom: "1px solid #e5e7eb",
                                  color: "#16a34a",
                                  fontWeight: 500,
                                }}
                              >
                                Complete
                              </td>
                              <td
                                style={{
                                  padding: "6px 4px",
                                  borderBottom: "1px solid #e5e7eb",
                                }}
                              />
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
