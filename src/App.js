import { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import { supabase } from "./supabaseClient";
import { useAuth } from "./useAuth";
import Auth from "./Auth";

import Layout from "./Layout";
import RequireRole from "./RequireRole";

// Director / club views
import DirectorDashboard from "./DirectorDashboard";
import DirectorTrainingAnalytics from "./DirectorTrainingAnalytics";
import ClubDashboard from "./ClubDashboard";
import ClubAlerts from "./ClubAlerts";
import ClubTrends from "./ClubTrends";
import ClubBehaviorDashboard from "./ClubBehaviorDashboard";
import ClubIncidentDashboard from "./ClubIncidentDashboard";

// Coach views
import CoachDashboard from "./CoachDashboard";
import CoachHome from "./CoachHome";
import CoachTrainingView from "./CoachTrainingView";

// Parent views
import ParentDashboard from "./ParentDashboard";
import ParentTrainingProgress from "./ParentTrainingProgress";
import ParentTrainingTracker from "./ParentTrainingTracker";

// Referee
import RefereePortal from "./RefereePortal";

// Shared / teams
import Teams from "./Teams";
import TeamDetail from "./TeamDetail";

// Club Setup Wizard
import ClubSetupWizard from "./ClubSetupWizard";

// ⭐ NEW — Admin Panel
import AdminPanel from "./AdminPanel";

// Test pages (no auth required)
import TestLanding from "./test-pages/TestLanding";
import TestDirector from "./test-pages/TestDirector";
import TestCoach from "./test-pages/TestCoach";
import TestParent from "./test-pages/TestParent";
import TestPlayer from "./test-pages/TestPlayer";
import TestReferee from "./test-pages/TestReferee";

function Unauthorized() {
  return (
    <div style={{ padding: 20 }}>
      <h2>Access Restricted</h2>
      <p style={{ color: "#6b7280" }}>
        You don’t have permission to view this page.
      </p>
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();
  const [debugRole, setDebugRole] = useState(null);

  if (loading) {
    return <p style={{ padding: 20 }}>Loading…</p>;
  }

  const realRole = user?.role || null;
  const effectiveRole = debugRole || realRole;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  const directorClubId = user?.user_metadata?.club_id;

  const defaultPath =
    effectiveRole === "director"
      ? directorClubId
        ? "/director"
        : "/setup-club"
      : effectiveRole === "coach"
      ? "/coach"
      : effectiveRole === "referee"
      ? "/referee"
      : effectiveRole === "parent"
      ? `/parent/training/${user?.parent_id || "me"}`
      : "/login";

  return (
    <Router basename={process.env.PUBLIC_URL}>
      <Routes>
        {/* TEST PAGES (no auth required) */}
        <Route path="/test" element={<TestLanding />} />
        <Route path="/test/director" element={<TestDirector />} />
        <Route path="/test/coach" element={<TestCoach />} />
        <Route path="/test/parent" element={<TestParent />} />
        <Route path="/test/player" element={<TestPlayer />} />
        <Route path="/test/referee" element={<TestReferee />} />

        {/* LOGIN */}
        <Route
          path="/login"
          element={<Auth onAuth={() => (window.location.href = "/")} />}
        />

        {/* IF NOT LOGGED IN → REDIRECT EVERYTHING */}
        {!user && (
          <Route path="*" element={<Navigate to="/login" replace />} />
        )}

        {/* AUTHENTICATED AREA */}
        {user && (
          <>
            {/* ROOT REDIRECT */}
            <Route path="/" element={<Navigate to={defaultPath} replace />} />

            {/* ----------------------------- */}
            {/* CLUB SETUP WIZARD (DIRECTOR) */}
            {/* ----------------------------- */}
            <Route
              path="/setup-club"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["director", "admin"]}>
                    <ClubSetupWizard user={user} />
                  </RequireRole>
                </Layout>
              }
            />

            {/* ----------------------------- */}
            {/* ⭐ NEW ADMIN ROUTE */}
            {/* ----------------------------- */}
            <Route
              path="/admin"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["director", "admin"]}>
                    <AdminPanel
                      clubId={user?.user_metadata?.club_id}
                      directorId={user?.id}
                    />
                  </RequireRole>
                </Layout>
              }
            />

            {/* ----------------------------- */}
            {/* DIRECTOR ROUTES */}
            {/* ----------------------------- */}

            <Route
              path="/director"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["director", "admin"]}>
                    <DirectorDashboard role={effectiveRole} user={user} />
                  </RequireRole>
                </Layout>
              }
            />

            <Route
              path="/director/training"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["director", "admin"]}>
                    <DirectorTrainingAnalytics role={effectiveRole} user={user} />
                  </RequireRole>
                </Layout>
              }
            />

            <Route
              path="/club"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["director", "admin"]}>
                    <ClubDashboard role={effectiveRole} user={user} />
                  </RequireRole>
                </Layout>
              }
            />

            <Route
              path="/alerts"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["director", "admin"]}>
                    <ClubAlerts role={effectiveRole} user={user} />
                  </RequireRole>
                </Layout>
              }
            />

            <Route
              path="/trends"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["director", "admin"]}>
                    <ClubTrends role={effectiveRole} user={user} />
                  </RequireRole>
                </Layout>
              }
            />

            <Route
              path="/club-behavior"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["director", "admin"]}>
                    <ClubBehaviorDashboard role={effectiveRole} user={user} />
                  </RequireRole>
                </Layout>
              }
            />

            <Route
              path="/club-incidents"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["director", "admin"]}>
                    <ClubIncidentDashboard role={effectiveRole} user={user} />
                  </RequireRole>
                </Layout>
              }
            />

            <Route
              path="/parent-training"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["director", "coach"]}>
                    <ParentTrainingTracker role={effectiveRole} user={user} />
                  </RequireRole>
                </Layout>
              }
            />

            <Route
              path="/teams"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["director", "coach"]}>
                    <Teams
                      userRole={effectiveRole}
                      coachTeams={user?.team_id ? [user.team_id] : []}
                    />
                  </RequireRole>
                </Layout>
              }
            />

            <Route
              path="/teams/:teamId"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <TeamDetail role={effectiveRole} user={user} />
                </Layout>
              }
            />

            {/* ----------------------------- */}
            {/* COACH ROUTES */}
            {/* ----------------------------- */}

            <Route
              path="/coach"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["coach"]}>
                    <CoachHome
                      role={effectiveRole}
                      user={user}
                      coachTeams={user?.team_id ? [user.team_id] : []}
                    />
                  </RequireRole>
                </Layout>
              }
            />

            <Route
              path="/coach/training"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["coach"]}>
                    <CoachTrainingView
                      role={effectiveRole}
                      user={user}
                      coachTeamId={user.team_id}
                    />
                  </RequireRole>
                </Layout>
              }
            />

            <Route
              path="/coach/dashboard"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["coach"]}>
                    <CoachDashboard role={effectiveRole} user={user} />
                  </RequireRole>
                </Layout>
              }
            />

            {/* ----------------------------- */}
            {/* PARENT ROUTES */}
            {/* ----------------------------- */}

            <Route
              path="/parent"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["parent"]}>
                    <ParentDashboard role={effectiveRole} user={user} />
                  </RequireRole>
                </Layout>
              }
            />

            <Route
              path="/parent/training/:parentId"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["parent"]}>
                    <ParentTrainingProgress
                      role={effectiveRole}
                      user={user}
                      parentId={user.parent_id}
                    />
                  </RequireRole>
                </Layout>
              }
            />

            {/* ----------------------------- */}
            {/* REFEREE ROUTES */}
            {/* ----------------------------- */}

            <Route
              path="/referee"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <RequireRole role={effectiveRole} roles={["referee"]}>
                    <RefereePortal role={effectiveRole} user={user} />
                  </RequireRole>
                </Layout>
              }
            />

            {/* ----------------------------- */}
            {/* FALLBACK */}
            {/* ----------------------------- */}

            <Route
              path="*"
              element={
                <Layout
                  user={user}
                  role={effectiveRole}
                  onLogout={handleLogout}
                  debugRole={debugRole}
                  setDebugRole={setDebugRole}
                >
                  <Unauthorized />
                </Layout>
              }
            />
          </>
        )}
      </Routes>
    </Router>
  );
}
