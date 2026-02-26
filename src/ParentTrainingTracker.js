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
          background: safe >= 80 ? "#16a34a" : safe >= 50 ? "#f59e0b" : "#dc2626",
          transition: "width 0.2s ease",
        }}
      />
    </div>
  );
}

export default function ParentTrainingTracker() {
  const [seasons, setSeasons] = useState(["2026", "2025", "2024"]);
  const [selectedSeason, setSelectedSeason] = useState("2026");

  const [teams, setTeams] = useState([]);
  const [parents, setParents] = useState([]);
  const [modules, setModules] = useState([]); // training modules
  const [training, setTraining] = useState([]); // parent training records

  const [loading, setLoading] = useState(true);
  const [expandedTeamId, setExpandedTeamId] = useState(null);
  const [expandedModuleByTeam, setExpandedModuleByTeam] = useState({}); // { [teamId]: moduleId }

  useEffect(() => {
    async function loadData() {
      setLoading(true);

      // Teams
      const { data: teamData } = await supabase
        .from("teams")
        .select("*")
        .order("name", { ascending: true });

      // Parents (assumes parents table has team_id)
      const { data: parentData } = await supabase
        .from("parents")
        .select("*");

      // Modules (simple list of training modules)
      // Assumes modules table has: id, name, season (optional)
      const { data: moduleData } = await supabase
        .from("modules")
        .select("*")
        .order("name", { ascending: true });

      // Parent training status
      // Assumes parent_training has: id, parent_id, team_id, module_id, season, completed (bool)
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
  function parentsForTeam(teamId) {
    return parents.filter((p) => p.team_id === teamId);
  }

  function modulesForSeason() {
    // If modules are season-specific, filter here; otherwise return all
    return modules.filter(
      (m) => !m.season || m.season === selectedSeason
    );
  }

  function trainingForParentModule(parentId, teamId, moduleId) {
    return training.find(
      (t) =>
        t.parent_id === parentId &&
        t.team_id === teamId &&
        t.module_id === moduleId &&
        t.season === selectedSeason
    );
  }

  function moduleCompletionForTeam(teamId, moduleId) {
    const teamParents = parentsForTeam(teamId);
    if (teamParents.length === 0) {
      return { completed: 0, total: 0, percent: 0 };
    }

    const completedCount = teamParents.filter((p) => {
      const record = trainingForParentModule(p.id, teamId, moduleId);
      return record && record.completed;
    }).length;

    const percent = (completedCount / teamParents.length) * 100;
    return { completed: completedCount, total: teamParents.length, percent };
  }

  function overallTeamCompletion(teamId) {
    const teamParents = parentsForTeam(teamId);
    const seasonModules = modulesForSeason();

    if (teamParents.length === 0 || seasonModules.length === 0) {
      return { completed: 0, total: 0, percent: 0 };
    }

    const totalSlots = teamParents.length * seasonModules.length;
    let completedSlots = 0;

    teamParents.forEach((p) => {
      seasonModules.forEach((m) => {
        const record = trainingForParentModule(p.id, teamId, m.id);
        if (record && record.completed) completedSlots += 1;
      });
    });

    const percent = (completedSlots / totalSlots) * 100;
    return { completed: completedSlots, total: totalSlots, percent };
  }

  const clubSummary = useMemo(() => {
    const seasonModules = modulesForSeason();
    if (parents.length === 0 || seasonModules.length === 0) {
      return { completed: 0, total: 0, percent: 0 };
    }

    const totalSlots = parents.length * seasonModules.length;
    let completedSlots = 0;

    parents.forEach((p) => {
      seasonModules.forEach((m) => {
        const record = training.find(
          (t) =>
            t.parent_id === p.id &&
            t.module_id === m.id &&
            t.season === selectedSeason
        );
        if (record && record.completed) completedSlots += 1;
      });
    });

    const percent = (completedSlots / totalSlots) * 100;
    return { completed: completedSlots, total: totalSlots, percent };
  }, [parents, modules, training, selectedSeason]);

  async function markComplete(parent, teamId, moduleId) {
    const existing = trainingForParentModule(parent.id, teamId, moduleId);

    if (existing) {
      const { data, error } = await supabase
        .from("parent_training")
        .update({ completed: true })
        .eq("id", existing.id)
        .select();

      if (!error && data) {
        setTraining((prev) =>
          prev.map((t) => (t.id === existing.id ? data[0] : t))
        );
      }
    } else {
      const { data, error } = await supabase
        .from("parent_training")
        .insert({
          parent_id: parent.id,
          team_id: teamId,
          module_id: moduleId,
          season: selectedSeason,
          completed: true,
        })
        .select();

      if (!error && data) {
        setTraining((prev) => [...prev, data[0]]);
      }
    }
  }

  async function markAllComplete(teamId, moduleId) {
    const teamParents = parentsForTeam(teamId);

    const inserts = [];
    const updates = [];

    teamParents.forEach((parent) => {
      const existing = trainingForParentModule(parent.id, teamId, moduleId);
      if (existing) {
        updates.push(existing.id);
      } else {
        inserts.push({
          parent_id: parent.id,
          team_id: teamId,
          module_id: moduleId,
          season: selectedSeason,
          completed: true,
        });
      }
    });

    if (updates.length > 0) {
      const { data, error } = await supabase
        .from("parent_training")
        .update({ completed: true })
        .in("id", updates)
        .select();

      if (!error && data) {
        setTraining((prev) =>
          prev.map((t) =>
            updates.includes(t.id)
              ? data.find((d) => d.id === t.id) || t
              : t
          )
        );
      }
    }

    if (inserts.length > 0) {
      const { data, error } = await supabase
        .from("parent_training")
        .insert(inserts)
        .select();

      if (!error && data) {
        setTraining((prev) => [...prev, ...data]);
      }
    }
  }

  async function sendReminder(parent, teamId, moduleId) {
    // Hook into nudges / nudge_queue
    await supabase.from("nudges").insert({
      team_id: teamId,
      message: `Reminder: Parent training incomplete for ${parent.name || "parent"} on module ${moduleId}.`,
      severity: "warning",
      role: "parent",
    });

    alert("Reminder queued.");
  }

  async function sendReminderToAllIncomplete(teamId, moduleId) {
    const teamParents = parentsForTeam(teamId);
    const incompleteParents = teamParents.filter((p) => {
      const record = trainingForParentModule(p.id, teamId, moduleId);
      return !record || !record.completed;
    });

    if (incompleteParents.length === 0) {
      alert("No incomplete parents for this module.");
      return;
    }

    const inserts = incompleteParents.map((parent) => ({
      team_id: teamId,
      message: `Reminder: Parent training incomplete for ${parent.name || "parent"} on module ${moduleId}.`,
      severity: "warning",
      role: "parent",
    }));

    await supabase.from("nudges").insert(inserts);
    alert("Reminders queued for all incomplete parents.");
  }

  function exportCsv() {
    const seasonModules = modulesForSeason();
    const rows = [];

    teams.forEach((team) => {
      const teamParents = parentsForTeam(team.id);
      seasonModules.forEach((mod) => {
        teamParents.forEach((parent) => {
          const record = trainingForParentModule(parent.id, team.id, mod.id);
          rows.push({
            team: team.name,
            parent: parent.name || "Unnamed Parent",
            module: mod.name,
            season: selectedSeason,
            completed: record && record.completed ? "Yes" : "No",
          });
        });
      });
    });

    const header = ["Team", "Parent", "Module", "Season", "Completed"];
    const csv = [
      header.join(","),
      ...rows.map((r) =>
        [r.team, r.parent, r.module, r.season, r.completed]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `parent_training_${selectedSeason}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return <p style={{ padding: 20 }}>Loading parent training…</p>;
  }

  const seasonModules = modulesForSeason();

  return (
    <div style={{ padding: 20 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <div>
          <h1>Parent Training Tracker</h1>
          <p style={{ color: "#6b7280" }}>
            Track parent training completion by team, module, and season.
          </p>
        </div>

        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div>
            <label style={{ fontSize: "0.85rem", color: "#4b5563" }}>
              Season:
            </label>
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              style={{ marginLeft: 8 }}
            >
              {seasons.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={exportCsv}
            style={{
              padding: "6px 10px",
              background: "#111827",
              color: "white",
              borderRadius: 4,
              border: "none",
              cursor: "pointer",
              fontSize: "0.85rem",
            }}
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Club summary */}
      <div
        style={{
          marginBottom: 24,
          padding: 16,
          borderRadius: 8,
          border: "1px solid #e5e7eb",
          background: "#f9fafb",
        }}
      >
        <strong>Club Summary</strong>
        <p style={{ margin: "4px 0" }}>
          {clubSummary.completed} of {clubSummary.total} training slots
          completed ({Math.round(clubSummary.percent)}%).
        </p>
        <ProgressBar percent={clubSummary.percent} />
      </div>

      {/* Team summary dashboard */}
      <div
        style={{
          marginBottom: 24,
          padding: 16,
          borderRadius: 8,
          border: "1px solid #e5e7eb",
          background: "#ffffff",
        }}
      >
        <strong>Team Summary</strong>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginTop: 8,
            fontSize: "0.9rem",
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
              <th
                style={{
                  textAlign: "left",
                  padding: "6px 4px",
                  borderBottom: "1px solid #e5e7eb",
                }}
              >
                Completion
              </th>
              <th
                style={{
                  textAlign: "left",
                  padding: "6px 4px",
                  borderBottom: "1px solid #e5e7eb",
                }}
              >
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {teams.map((team) => {
              const { percent } = overallTeamCompletion(team.id);
              let status = "On Track";
              if (percent < 50) status = "Needs Attention";
              if (percent === 0) status = "No Progress";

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
                  <td
                    style={{
                      padding: "6px 4px",
                      borderBottom: "1px solid #f3f4f6",
                    }}
                  >
                    {Math.round(percent)}%
                  </td>
                  <td
                    style={{
                      padding: "6px 4px",
                      borderBottom: "1px solid #f3f4f6",
                      color:
                        status === "Needs Attention"
                          ? "#dc2626"
                          : status === "No Progress"
                          ? "#6b7280"
                          : "#16a34a",
                    }}
                  >
                    {status}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Teams list with modules and parents */}
      {teams.length === 0 ? (
        <p>No teams found.</p>
      ) : (
        teams.map((team) => {
          const isTeamExpanded = expandedTeamId === team.id;
          const teamParents = parentsForTeam(team.id);

          return (
            <div
              key={team.id}
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: 8,
                marginBottom: 16,
                background: "#ffffff",
              }}
            >
              {/* Team header */}
              <button
                onClick={() =>
                  setExpandedTeamId(isTeamExpanded ? null : team.id)
                }
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: 16,
                  background: "transparent",
                  border: "none",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      display: "inline-block",
                      transform: isTeamExpanded ? "rotate(90deg)" : "rotate(0deg)",
                      transition: "transform 0.15s ease",
                    }}
                  >
                    ▶
                  </span>
                  <div>
                    <div style={{ fontWeight: "bold" }}>{team.name}</div>
                    <div style={{ fontSize: "0.9rem", color: "#6b7280" }}>
                      {teamParents.length === 0
                        ? "No parents assigned"
                        : `${teamParents.length} parents assigned`}
                    </div>
                  </div>
                </div>
                <div style={{ width: 200 }}>
                  <ProgressBar
                    percent={overallTeamCompletion(team.id).percent}
                  />
                </div>
              </button>

              {/* Expanded team content */}
              {isTeamExpanded && (
                <div
                  style={{
                    padding: 16,
                    borderTop: "1px solid #e5e7eb",
                    background: "#f9fafb",
                  }}
                >
                  {teamParents.length === 0 ? (
                    <p style={{ color: "#6b7280" }}>
                      No parents assigned to this team.
                    </p>
                  ) : seasonModules.length === 0 ? (
                    <p style={{ color: "#6b7280" }}>
                      No training modules configured for this season.
                    </p>
                  ) : (
                    seasonModules.map((mod) => {
                      const moduleKey = `${team.id}-${mod.id}`;
                      const expandedModuleId = expandedModuleByTeam[team.id];
                      const isModuleExpanded = expandedModuleId === mod.id;

                      const { completed, total, percent } =
                        moduleCompletionForTeam(team.id, mod.id);

                      const incompleteParents = teamParents.filter((p) => {
                        const record = trainingForParentModule(
                          p.id,
                          team.id,
                          mod.id
                        );
                        return !record || !record.completed;
                      });

                      const completeParents = teamParents.filter((p) => {
                        const record = trainingForParentModule(
                          p.id,
                          team.id,
                          mod.id
                        );
                        return record && record.completed;
                      });

                      return (
                        <div
                          key={moduleKey}
                          style={{
                            borderRadius: 8,
                            border: "1px solid #e5e7eb",
                            background: "#ffffff",
                            marginBottom: 12,
                          }}
                        >
                          {/* Module header */}
                          <button
                            onClick={() =>
                              setExpandedModuleByTeam((prev) => ({
                                ...prev,
                                [team.id]:
                                  isModuleExpanded ? null : mod.id,
                              }))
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
                                  transform: isModuleExpanded
                                    ? "rotate(90deg)"
                                    : "rotate(0deg)",
                                  transition: "transform 0.15s ease",
                                }}
                              >
                                ▶
                              </span>
                              <div>
                                <div style={{ fontWeight: 600 }}>
                                  {mod.name}
                                </div>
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

                          {/* Module expanded content */}
                          {isModuleExpanded && (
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
                                  onClick={() =>
                                    markAllComplete(team.id, mod.id)
                                  }
                                  style={{
                                    padding: "4px 8px",
                                    background: "#16a34a",
                                    color: "white",
                                    border: "none",
                                    borderRadius: 4,
                                    cursor: "pointer",
                                    fontSize: "0.85rem",
                                  }}
                                >
                                  Mark All Complete
                                </button>
                                <button
                                  onClick={() =>
                                    sendReminderToAllIncomplete(
                                      team.id,
                                      mod.id
                                    )
                                  }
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

                              {/* Incomplete group */}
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
                                              borderBottom:
                                                "1px solid #e5e7eb",
                                            }}
                                          >
                                            {parent.name ||
                                              "Unnamed Parent"}
                                          </td>
                                          <td
                                            style={{
                                              padding: "6px 4px",
                                              borderBottom:
                                                "1px solid #e5e7eb",
                                              color: "#dc2626",
                                              fontWeight: 500,
                                            }}
                                          >
                                            Incomplete
                                          </td>
                                          <td
                                            style={{
                                              padding: "6px 4px",
                                              borderBottom:
                                                "1px solid #e5e7eb",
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
                                                  markComplete(
                                                    parent,
                                                    team.id,
                                                    mod.id
                                                  )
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
                                                  sendReminder(
                                                    parent,
                                                    team.id,
                                                    mod.id
                                                  )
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

                              {/* Complete group */}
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
                                              borderBottom:
                                                "1px solid #e5e7eb",
                                            }}
                                          >
                                            {parent.name ||
                                              "Unnamed Parent"}
                                          </td>
                                          <td
                                            style={{
                                              padding: "6px 4px",
                                              borderBottom:
                                                "1px solid #e5e7eb",
                                              color: "#16a34a",
                                              fontWeight: 500,
                                            }}
                                          >
                                            Complete
                                          </td>
                                          <td
                                            style={{
                                              padding: "6px 4px",
                                              borderBottom:
                                                "1px solid #e5e7eb",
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
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
