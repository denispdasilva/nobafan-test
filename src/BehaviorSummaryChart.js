// src/BehaviorSummaryChart.js
export default function BehaviorSummaryChart({ positive, negative, neutral }) {
  const total = positive + negative + neutral;

  if (total === 0) {
    return (
      <div style={{ textAlign: "center", color: "#6b7280", marginBottom: 20 }}>
        No behavior events yet.
      </div>
    );
  }

  const posPct = (positive / total) * 100;
  const negPct = (negative / total) * 100;
  const neuPct = (neutral / total) * 100;

  return (
    <div style={{ marginBottom: 24 }}>
      <h4 style={{ marginBottom: 8 }}>Behavior Summary</h4>

      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        {/* Donut Chart */}
        <svg width="120" height="120" viewBox="0 0 42 42">
          <circle
            r="15.915"
            cx="21"
            cy="21"
            fill="transparent"
            stroke="#16a34a"
            strokeWidth="6"
            strokeDasharray={`${posPct} ${100 - posPct}`}
            strokeDashoffset="25"
          />
          <circle
            r="15.915"
            cx="21"
            cy="21"
            fill="transparent"
            stroke="#dc2626"
            strokeWidth="6"
            strokeDasharray={`${negPct} ${100 - negPct}`}
            strokeDashoffset={25 - posPct}
          />
          <circle
            r="15.915"
            cx="21"
            cy="21"
            fill="transparent"
            stroke="#6b7280"
            strokeWidth="6"
            strokeDasharray={`${neuPct} ${100 - neuPct}`}
            strokeDashoffset={25 - posPct - negPct}
          />
        </svg>

        {/* Legend */}
        <div style={{ fontSize: "0.9rem", color: "#374151" }}>
          <div style={{ marginBottom: 4 }}>
            <span style={{ color: "#16a34a", fontWeight: 600 }}>●</span> Positive: {positive}
          </div>
          <div style={{ marginBottom: 4 }}>
            <span style={{ color: "#dc2626", fontWeight: 600 }}>●</span> Negative: {negative}
          </div>
          <div>
            <span style={{ color: "#6b7280", fontWeight: 600 }}>●</span> Neutral: {neutral}
          </div>
        </div>
      </div>
    </div>
  );
}
