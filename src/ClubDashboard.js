// src/ClubDashboard.js
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabaseClient";

import {
  buildBehaviorSeries,
  detectTrend,
  countBehaviorCategories,
  getColor
} from "./utils/behavior";

// Inline Sparkline reused from TeamDetail
function Sparkline({ series }) {
  if (!series || series.length === 0) return null;

  const width = 220;
  const height = 70;
  const padding = 10;

  const xs = series.map((_, i) =>
    padding + (i * (width - 2 * padding)) / Math.max(series.length - 1, 1)
  );

  const ys = series.map((p) => {
    const clamped = Math.max(0, Math.min(100, p.score));
    return padding + ((100 - clamped) * (height - 2 * padding)) / 100;
  });

  const path = xs
    .map((x, i) => `${i === 0 ? "M" : "L"} ${x} ${ys[i]}`)
    .join(" ");

  const lastScore = series[series.length - 1].score;

  return (
    <svg width={width} height={height}>
      <rect
        x="0"
        y="0"
        width={width}
        height={height}
        fill="#f9fafb"
        stroke="#e5e7eb"
        rx="6"
      />
      <path d={path} fill="none" stroke={getColor(lastScore)} strokeWidth="2" />
      {xs.map((x, i) => (
        <circle
          key={i}
          cx={x}
          cy={ys[i]}
          r="3"
          fill="white"
          stroke={getColor(series[i].score)}
        />
      ))}
    </svg>
  );
}

export default function ClubDashboard() {
  const [teams, setTeams] = useState([]);
  const [behaviorEvents, setBehaviorEvents] = useState([]);
  const [parents, setParents] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [refFeedback, setRefFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  // ⭐ Club-level filters
  const [ageGroupFilter, setAgeGroupFilter] = useState("all");
  const [divisionFilter, setDivisionFilter] = useState("all");
  const [seasonFilter, setSeasonFilter] = useState("all");

  useEffect(() => {
    async function load() {
      setLoading(true);

      const [
        { data: teamData },
        { data: behaviorData },
        { data: parentData },
        { data: incidentData },
        { data: refData }
      ] = await Promise.all([
        supabase.from("teams").select("*"),
        supabase.from("behavior_events").select("*"),
        supabase.from("parents").select("*"),
        supabase.from("incidents").select("*"),
        supabase.from("referee_feedback").select("*")
      ]);

      setTeams(teamData || []);
      setBehaviorEvents(behaviorData || []);
      setParents(parentData || []);
      setIncidents(incidentData || []);
      setRefFeedback(refData || []);

      setLoading(false);
    }

    load();
  }, []);

  // --- Scoring helpers per team ---
  function behaviorScore(teamId) {
    const events = behaviorEvents.filter((e) => e.team_id === teamId);
    if (!events.length) return 70;
    const total = events.reduce((sum, e) => sum + (e.value || 0), 0);
    return Math.max(0, Math.min(100, 70 + total));
  }

  function parentScore(teamId) {
    const ps = parents.filter((p) => p.team_id === teamId);
    if (!ps.length) return 50;
    const completed = ps.filter((p) => p.training_completed).length;
    return Math.round((completed / ps.length) * 100);
  }

  function incidentScore(teamId) {
    const incs = incidents.filter((i) => i.team_id === teamId);
    if (!incs.length) return 100;

    let penalty = 0;
    incs.forEach((i) => {
      if (i.severity === "low") penalty += 5;
      else if (i.severity === "medium") penalty += 15;
      else if (i.severity === "high") penalty += 30;
    });

    return Math.max(0, 100 - penalty);
  }

  function refereeScore(teamId) {
    const refs = refFeedback.filter((f) => f.team_id === teamId);
    if (!refs.length) return 70;

    const avg =
      refs.reduce((sum, f) => sum + (f.rating || 0), 0) / refs.length;

    return Math.round(40 + (avg - 1) * (60 / 4));
  }

  function SHS(teamId) {
    const b = behaviorScore(teamId);
    const p = parentScore(teamId);
    const i = incidentScore(teamId);
    const r = refereeScore(teamId);

    return Math.round(b * 0.4 + p * 0.15 + i * 0.2 + r * 0.25);
  }

  if (loading) {
    return <p style={{ padding: 20 }}>Loading club dashboard…</p>;
  }

  // ⭐ Apply club-level filters
  const filteredTeams = teams.filter((t) => {
    const ageMatch = ageGroupFilter === "all" || t.age_group === ageGroupFilter;
    const divisionMatch =
      divisionFilter === "all" || t.division === divisionFilter;
    const seasonMatch = seasonFilter === "all" || t.season === seasonFilter;
    return ageMatch && divisionMatch && seasonMatch;
  });

  // ⭐ Build per-team derived data
  const teamCards = filteredTeams.map((team) => {
    const teamEvents = behaviorEvents.filter((e) => e.team_id === team.id);
    const behaviorSeries = buildBehaviorSeries(teamEvents);
    const trend = detectTrend(behaviorSeries);
    const { positive, negative, neutral } = countBehaviorCategories(teamEvents);
    const shs = SHS(team.id);
    const color = getColor(shs);

    return {
      team,
      shs,
      color,
      behaviorSeries,
      trend,
      positive,
      negative,
      neutral
    };
  });

  // ⭐ Teams needing attention (SHS < 60 OR negative trend)
  const attentionTeams = teamCards.filter(
    (t) => t.shs < 60 || t.trend === "down"
  );

  // Sort by SHS descending
  teamCards.sort((a, b) => b.shs - a.shs);

  return (
    <div style={{ padding: 20, maxWidth: 1100, margin: "0 auto" }}>
      <h1>Club Dashboard</h1>

      {/* ⭐ Club-level filters */}
      <div
        style={{
          display: "flex",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 24
        }}
      >
        <div>
          <label>Age Group</label>
          <br />
          <select
            value={ageGroupFilter}
            onChange={(e) => setAgeGroupFilter(e.target.value)}
            style={{ padding: 6 }}
          >
            <option value="all">All</option>
            <option value="U8">U8</option>
            <option value="U9">U9</option>
            <option value="U10">U10</option>
            <option value="U11">U11</option>
            <option value="U12">U12</option>
            <option value="U13">U13</option>
            <option value="U14">U14</option>
            <option value="U15">U15</option>
            <option value="U16">U16</option>
            <option value="U17">U17</option>
            <option value="U18">U18</option>
            <option value="U18">U19</option>
          </select>
        </div>

        <div>
          <label>Division</label>
          <br />
          <select
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value)}
            style={{ padding: 6 }}
          >
            <option value="all">All</option>
            <option value="Recreational">Recreational</option>
            <option value="Competitive">Competitive</option>
            <option value="Elite">Elite</option>
          </select>
        </div>

        <div>
          <label>Season</label>
          <br />
          <select
            value={seasonFilter}
            onChange={(e) => setSeasonFilter(e.target.value)}
            style={{ padding: 6 }}
          >
            <option value="all">All</option>
            <option value="Fall">Fall</option>
            <option value="Winter">Winter</option>
            <option value="Spring">Spring</option>
            <option value="Summer">Summer</option>
          </select>
        </div>
      </div>

      {/* ⭐ Teams needing attention */}
      {attentionTeams.length > 0 && (
        <section
          style={{
            marginBottom: 32,
            padding: 16,
            border: "1px solid #fca5a5",
            background: "#fef2f2",
            borderRadius: 8
          }}
        >
          <h3 style={{ marginTop: 0, color: "#b91c1c" }}>
            Teams Needing Attention
          </h3>

          <ul style={{ paddingLeft: 20 }}>
            {attentionTeams.map((t) => (
              <li key={t.team.id} style={{ marginBottom: 6 }}>
                <strong>{t.team.name}</strong> — SHS {t.shs} (trend:{" "}
                {t.trend})
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ⭐ Team cards */}
      {teamCards.length === 0 ? (
        <p>No teams match the selected filters.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 16
          }}
        >
          {teamCards.map(
            ({
              team,
              shs,
              color,
              behaviorSeries,
              trend,
              positive,
              negative,
              neutral
            }) => (
              <div
                key={team.id}
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                  padding: 16,
                  background: "#ffffff",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12
                }}
              >
                {/* Header */}
                <div style={{ display: "flex", alignItems: "center" }}>
                  <h3 style={{ margin: 0 }}>{team.name}</h3>
                  <div
                    style={{
                      marginLeft: "auto",
                      padding: "6px 12px",
                      borderRadius: 999,
                      backgroundColor: color,
                      color: "white",
                      fontWeight: "bold",
                      fontSize: "0.9rem"
                    }}
                  >
                    SHS {shs}
                  </div>
                </div>

                {/* Sparkline */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      marginBottom: 4
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.9rem",
                        color: "#4b5563",
                        fontWeight: 500
                      }}
                    >
                      Behavior Trend
                    </span>
                    <span
                      style={{
                        fontSize: "0.8rem",
                        color: "#6b7280"
                      }}
                    >
                      Trend: <strong>{trend}</strong>
                    </span>
                  </div>
                  <Sparkline series={behaviorSeries} />
                </div>

                {/* Behavior category counts */}
                <div
                  style={{
                    display: "flex",
                    gap: 12,
                    fontSize: "0.85rem",
                    color: "#374151"
                  }}
                >
                  <span>🟢 {positive} positive</span>
                  <span>🔴 {negative} negative</span>
                  <span>⚪ {neutral} neutral</span>
                </div>

                {/* View team link */}
                <div style={{ marginTop: 4 }}>
                  <Link
                    to={`/teams/${team.id}`}
                    style={{
                      color: "#2563eb",
                      fontSize: "0.9rem",
                      textDecoration: "none",
                      fontWeight: 500
                    }}
                  >
                    View team →
                  </Link>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
