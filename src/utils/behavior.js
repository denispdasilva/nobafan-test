
//
// ⭐ EVENT TYPE NORMALIZATION
//
export function normalizeEventType(raw) {
  if (!raw) return "";
  return raw
    .toString()
    .trim()
    .toLowerCase()
    .replace(/^"+|"+$/g, "")
    .replace(/\s+/g, "_");
}

//
// ⭐ SCORING HELPERS
//
export function clampScore(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

export function getColor(score) {
  if (score >= 80) return "green";
  if (score >= 50) return "goldenrod";
  return "crimson";
}

//
// ⭐ ROLLING BEHAVIOR SCORE SERIES
// Produces a time-series array for sparklines.
// Each point represents the cumulative behavior score up to that date.
//
export function buildBehaviorSeries(events) {
  if (!events || events.length === 0) {
    return [{ date: new Date(), score: 70 }];
  }

  // Sort oldest → newest
  const sorted = [...events].sort(
    (a, b) => new Date(a.created_at) - new Date(b.created_at)
  );

  let running = 70; // baseline
  const series = [];

  for (const e of sorted) {
    const value = typeof e.value === "number" ? e.value : 0;
    running = clampScore(running + value);
    series.push({
      date: new Date(e.created_at),
      score: running
    });
  }

  return series;
}

//
// ⭐ TREND DETECTION
// Returns: "improving", "declining", or "stable"
//
export function detectTrend(series) {
  if (!series || series.length < 2) return "stable";

  const first = series[0].score;
  const last = series[series.length - 1].score;

  const delta = last - first;

  if (delta > 3) return "improving";
  if (delta < -3) return "declining";
  return "stable";
}

//
// ⭐ EVENT CATEGORY COUNTS
//
export function countBehaviorCategories(events) {
  let positive = 0;
  let negative = 0;
  let neutral = 0;

  for (const e of events) {
    if (e.value > 0) positive++;
    else if (e.value < 0) negative++;
    else neutral++;
  }

  return { positive, negative, neutral };
}
