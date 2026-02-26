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
          background: "#16a34a",
          transition: "width 0.2s ease",
        }}
      />
    </div>
  );
}

export default function ParentTrainingProgress({ parentId }) {
  const [seasons] = useState(["2026", "2025", "2024"]);
  const [selectedSeason, setSelectedSeason] = useState("2026");

  const [parent, setParent] = useState(null);
  const [modules, setModules] = useState([]);
  const [training, setTraining] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!parentId) return;
      setLoading(true);

      const { data: parentData } = await supabase
        .from("parents")
        .select("*")
        .eq("id", parentId)
        .single();

      const { data: moduleData } = await supabase
        .from("modules")
        .select("*")
        .order("name", { ascending: true });

      const { data: trainingData } = await supabase
        .from("parent_training")
        .select("*")
        .eq("season", selectedSeason)
        .eq("parent_id", parentId);

      setParent(parentData || null);
      setModules(moduleData || []);
      setTraining(trainingData || []);
      setLoading(false);
    }

    loadData();
  }, [parentId, selectedSeason]);

  function modulesForSeason() {
    return modules.filter(
      (m) => !m.season || m.season === selectedSeason
    );
  }

  function trainingForModule(moduleId) {
    return training.find(
      (t) =>
        t.module_id === moduleId &&
        t.season === selectedSeason &&
        t.parent_id === parentId
    );
  }

  function overallCompletion() {
    const seasonModules = modulesForSeason();
    if (seasonModules.length === 0) return 0;

    let completed = 0;
    seasonModules.forEach((m) => {
      const record = trainingForModule(m.id);
      if (record && record.completed) completed += 1;
    });

    return (completed / seasonModules.length) * 100;
  }

  if (!parentId) {
    return (
      <p style={{ padding: 20 }}>
        No parent selected.
      </p>
    );
  }

  if (loading) {
    return <p style={{ padding: 20 }}>Loading your training…</p>;
  }

  const seasonModules = modulesForSeason();
  const overall = overallCompletion();

  return (
    <div
      style={{
        padding: 20,
        maxWidth: 600,
        margin: "0 auto",
      }}
    >
      {/* Header */}
      <div
        style={{
          marginBottom: 16,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.4rem", marginBottom: 4 }}>
            Your Required Training
          </h1>
          <p style={{ color: "#6b7280", fontSize: "0.95rem" }}>
            Complete the modules below to meet your club’s requirements for the{" "}
            {selectedSeason} season.
          </p>
        </div>
        <div>
          <label
            style={{
              fontSize: "0.8rem",
              color: "#4b5563",
              marginRight: 6,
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

      {/* Parent info */}
      <div
        style={{
          marginBottom: 16,
          padding: 12,
          borderRadius: 8,
          border: "1px solid #e5e7eb",
          background: "#ffffff",
        }}
      >
        <div style={{ fontSize: "0.9rem", color: "#4b5563" }}>
          Parent
        </div>
        <div style={{ fontSize: "1.1rem", fontWeight: "bold" }}>
          {parent?.name || "Parent"}
        </div>
      </div>

      {/* Overall progress */}
      <div
        style={{
          marginBottom: 20,
          padding: 16,
          borderRadius: 8,
          border: "1px solid #e5e7eb",
          background: "#f9fafb",
        }}
      >
        <div
          style={{
            fontSize: "0.9rem",
            color: "#4b5563",
            marginBottom: 4,
          }}
        >
          Overall Progress
        </div>
        <div style={{ fontSize: "1.4rem", fontWeight: "bold" }}>
          {Math.round(overall)}%
        </div>
        <div style={{ marginTop: 8 }}>
          <ProgressBar percent={overall} />
        </div>
        <div
          style={{
            fontSize: "0.85rem",
            color: "#6b7280",
            marginTop: 6,
          }}
        >
          Complete all required modules to finish your training for this season.
        </div>
      </div>

      {/* Modules list */}
      {seasonModules.length === 0 ? (
        <p style={{ color: "#6b7280" }}>
          No training modules are currently assigned for this season.
        </p>
      ) : (
        seasonModules.map((mod) => {
          const record = trainingForModule(mod.id);
          const isComplete = record && record.completed;

          return (
            <div
              key={mod.id}
              style={{
                marginBottom: 12,
                padding: 12,
                borderRadius: 8,
                border: "1px solid #e5e7eb",
                background: "#ffffff",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div>
                  <div
                    style={{
                      fontWeight: 600,
                      marginBottom: 2,
                    }}
                  >
                    {mod.name}
                  </div>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: isComplete ? "#16a34a" : "#dc2626",
                      fontWeight: 500,
                    }}
                  >
                    {isComplete ? "Complete" : "Incomplete"}
                  </div>
                </div>
                <div>
                  {!isComplete ? (
                    <button
                      style={{
                        padding: "6px 10px",
                        background: "#2563eb",
                        color: "white",
                        borderRadius: 6,
                        border: "none",
                        cursor: "pointer",
                        fontSize: "0.85rem",
                      }}
                      onClick={() =>
                        alert(
                          "This would open the training module (link/iframe/LMS)."
                        )
                      }
                    >
                      {record ? "Resume Training" : "Start Training"}
                    </button>
                  ) : (
                    <span
                      style={{
                        fontSize: "0.8rem",
                        color: "#16a34a",
                        fontWeight: 500,
                      }}
                    >
                      Thank you for completing this module.
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}

      {/* Completion message */}
      {seasonModules.length > 0 && overall === 100 && (
        <div
          style={{
            marginTop: 16,
            padding: 12,
            borderRadius: 8,
            border: "1px solid #bbf7d0",
            background: "#ecfdf5",
            fontSize: "0.9rem",
            color: "#166534",
          }}
        >
          You’ve completed all required training for the {selectedSeason} season.
          Thank you for supporting a positive club culture.
        </div>
      )}
    </div>
  );
}
