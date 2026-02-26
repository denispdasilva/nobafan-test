// AdminPanel.js
import React from "react";
import { useOnboardingProgress } from "./useOnboardingProgress";
import TeamsUpload from "./TeamsUpload";
import CoachesUpload from "./CoachesUpload";
import ParentsUpload from "./ParentsUpload";

export default function AdminPanel({ clubId, directorId }) {
  const { progress, loading, updateStep } = useOnboardingProgress(clubId, directorId);
  const [activeStep, setActiveStep] = React.useState(null);

  if (loading || !progress) {
    return (
      <div style={{ padding: 32, fontSize: 18, color: "#6b7280" }}>
        Loading admin panel…
      </div>
    );
  }

  const steps = [
    { key: "teams_uploaded", label: "Upload Teams" },
    { key: "coaches_uploaded", label: "Upload Coaches" },
    { key: "parents_uploaded", label: "Upload Parents" },
    { key: "season_confirmed", label: "Confirm Season" },
    { key: "review_complete", label: "Review & Finish" },
  ];

  const completedCount = steps.filter((s) => progress[s.key]).length;
  const totalSteps = steps.length;
  const percent = Math.round((completedCount / totalSteps) * 100);

  return (
    <div
      style={{
        maxWidth: 1200,
        margin: "0 auto",
        padding: "24px 16px",
      }}
    >
      {/* HEADER */}
      <h1
        style={{
          fontSize: 32,
          fontWeight: 700,
          marginBottom: 8,
          color: "#111827",
        }}
      >
        Club Admin Panel
      </h1>

      <p style={{ color: "#6b7280", marginBottom: 32 }}>
        Manage onboarding, data uploads, and club configuration.
      </p>

      {/* PROGRESS CARD */}
      <div
        style={{
          background: "white",
          padding: 24,
          borderRadius: 12,
          boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
          marginBottom: 32,
        }}
      >
        <h2
          style={{
            fontSize: 20,
            fontWeight: 600,
            marginBottom: 12,
            color: "#111827",
          }}
        >
          Onboarding Progress
        </h2>

        <div style={{ marginBottom: 8, color: "#374151" }}>
          {completedCount} of {totalSteps} steps completed ({percent}%)
        </div>

        <div
          style={{
            width: "100%",
            height: 12,
            background: "#e5e7eb",
            borderRadius: 6,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${percent}%`,
              height: "100%",
              background: "#3b82f6",
              transition: "width 0.3s ease",
            }}
          />
        </div>
      </div>

      {/* TWO-COLUMN LAYOUT */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 2fr",
          gap: 24,
        }}
      >
        {/* LEFT COLUMN — STEPS LIST */}
        <div>
          <div
            style={{
              background: "white",
              padding: 24,
              borderRadius: 12,
              boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
            }}
          >
            <h3
              style={{
                fontSize: 18,
                fontWeight: 600,
                marginBottom: 16,
                color: "#111827",
              }}
            >
              Setup Steps
            </h3>

            {steps.map((step) => {
              const done = progress[step.key];

              return (
                <div
                  key={step.key}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 0",
                    borderBottom: "1px solid #f3f4f6",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 20 }}>
                      {done ? "✅" : "⬜"}
                    </span>
                    <span
                      style={{
                        fontSize: 16,
                        color: done ? "#059669" : "#374151",
                        fontWeight: done ? 600 : 500,
                      }}
                    >
                      {step.label}
                    </span>
                  </div>

                  {!done && (
                    <button
                      onClick={() => setActiveStep(step.key)}
                      style={{
                        background: "#3b82f6",
                        color: "white",
                        border: "none",
                        padding: "6px 12px",
                        borderRadius: 6,
                        cursor: "pointer",
                        fontSize: 14,
                      }}
                    >
                      Open
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN — ACTIVE STEP PANEL */}
        <div>
          <div
            style={{
              background: "white",
              padding: 24,
              borderRadius: 12,
              minHeight: 300,
              boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
            }}
          >
            {!activeStep && (
              <div
                style={{
                  textAlign: "center",
                  color: "#6b7280",
                  paddingTop: 40,
                }}
              >
                <p>Select a step from the left to begin.</p>
              </div>
            )}

            {activeStep === "teams_uploaded" && (
              <TeamsUpload
                directorClubId={clubId}
                onStepComplete={() => updateStep({ teams_uploaded: true })}
              />
            )}

            {activeStep === "coaches_uploaded" && (
              <CoachesUpload
                directorClubId={clubId}
                onStepComplete={() => updateStep({ coaches_uploaded: true })}
              />
            )}

            {activeStep === "parents_uploaded" && (
              <ParentsUpload
                directorClubId={clubId}
                onStepComplete={() => updateStep({ parents_uploaded: true })}
              />
            )}

            {activeStep === "season_confirmed" && (
              <div style={{ textAlign: "center", paddingTop: 40 }}>
                <h3 style={{ marginBottom: 16 }}>Confirm Season</h3>
                <button
                  onClick={() => updateStep({ season_confirmed: true })}
                  style={{
                    background: "#10b981",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: 6,
                    cursor: "pointer",
                    fontSize: 16,
                  }}
                >
                  Mark Season as Confirmed
                </button>
              </div>
            )}

            {activeStep === "review_complete" && (
              <div style={{ textAlign: "center", paddingTop: 40 }}>
                <h3 style={{ marginBottom: 16 }}>Finalize Onboarding</h3>
                <button
                  onClick={() => updateStep({ review_complete: true })}
                  style={{
                    background: "#6366f1",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: 6,
                    cursor: "pointer",
                    fontSize: 16,
                  }}
                >
                  Complete Onboarding
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
