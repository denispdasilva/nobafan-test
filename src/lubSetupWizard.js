import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Papa from "papaparse";
import { supabase } from "./supabaseClient";
import "./ClubSetupWizard.css";

export default function ClubSetupWizard({ user }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [clubName, setClubName] = useState("");
  const [season, setSeason] = useState("");
  const [ageGroups, setAgeGroups] = useState("");

  const [clubId, setClubId] = useState(null);

  const [csvTeams, setCsvTeams] = useState([]);
  const [csvError, setCsvError] = useState(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const next = () => setStep((s) => s + 1);
  const back = () => setStep((s) => s - 1);

  const handleCreateClub = async () => {
    setSaving(true);
    setError(null);

    try {
      const { data, error: insertError } = await supabase
        .from("clubs")
        .insert({
          name: clubName,
          season: season || null,
        })
        .select("id")
        .single();

      if (insertError) throw insertError;

      const newClubId = data.id;
      setClubId(newClubId);

      const { error: updateUserError } = await supabase.auth.updateUser({
        data: {
          club_id: newClubId,
        },
      });

      if (updateUserError) throw updateUserError;

      setSaving(false);
      next();
    } catch (err) {
      console.error("Error creating club:", err);
      setError("There was a problem creating the club. Please try again.");
      setSaving(false);
    }
  };

  const handleCsvUpload = (e) => {
    setCsvError(null);
    const file = e.target.files[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data;

        const requiredCols = [
          "team_name",
          "age_group",
          "season",
          "coach_email",
          "coach_name",
        ];

        const missing = requiredCols.filter(
          (col) => !results.meta.fields.includes(col)
        );

        if (missing.length > 0) {
          setCsvError(
            `Missing required columns: ${missing.join(
              ", "
            )}. Expected: ${requiredCols.join(", ")}`
          );
          setCsvTeams([]);
          return;
        }

        setCsvTeams(rows);
      },
      error: (err) => {
        console.error("CSV parse error:", err);
        setCsvError("Could not parse CSV file. Please check the format.");
      },
    });
  };

  const handleImportTeams = async () => {
    if (!clubId) {
      setCsvError("Club ID is missing. Please go back and create the club.");
      return;
    }
    if (csvTeams.length === 0) {
      setCsvError("No teams found in CSV.");
      return;
    }

    setSaving(true);
    setCsvError(null);

    try {
      for (const row of csvTeams) {
        const teamName = row.team_name?.trim();
        const ageGroup = row.age_group?.trim();
        const teamSeason = row.season?.trim() || season || null;
        const coachEmail = row.coach_email?.trim().toLowerCase();
        const coachName = row.coach_name?.trim();

        if (!teamName || !ageGroup || !coachEmail) {
          console.warn("Skipping row with missing data:", row);
          continue;
        }

        const { data: existingUsers, error: userFetchError } =
          await supabase
            .from("profiles")
            .select("id, email, role")
            .eq("email", coachEmail)
            .limit(1);

        if (userFetchError) throw userFetchError;

        let coachUserId = null;

        if (existingUsers && existingUsers.length > 0) {
          coachUserId = existingUsers[0].id;
        } else {
          const { data: authUser, error: authError } =
            await supabase.auth.admin.createUser({
              email: coachEmail,
              email_confirm: true,
              user_metadata: {
                role: "coach",
                club_id: clubId,
              },
            });

          if (authError) throw authError;

          const newUser = authUser.user;

          const { error: profileError } = await supabase
            .from("profiles")
            .insert({
              id: newUser.id,
              email: coachEmail,
              role: "coach",
              name: coachName || null,
              club_id: clubId,
            });

          if (profileError) throw profileError;

          coachUserId = newUser.id;
        }

        const { data: teamData, error: teamError } = await supabase
          .from("teams")
          .insert({
            name: teamName,
            age_group: ageGroup,
            season: teamSeason,
            club_id: clubId,
            coach_id: coachUserId,
          })
          .select("id")
          .single();

        if (teamError) throw teamError;

        const teamId = teamData.id;

        const { error: updateCoachMetaError } =
          await supabase.auth.admin.updateUserById(coachUserId, {
            user_metadata: {
              role: "coach",
              club_id: clubId,
              team_id: teamId,
            },
          });

        if (updateCoachMetaError) {
          console.warn("Could not update coach metadata:", updateCoachMetaError);
        }
      }

      setSaving(false);
      next();
    } catch (err) {
      console.error("Error importing teams:", err);
      setCsvError(
        "There was a problem importing teams. Check the CSV and try again."
      );
      setSaving(false);
    }
  };

  const handleFinish = () => {
    navigate("/director");
  };

  return (
    <div className="club-setup-container">
      <div className="club-setup-card">
        <div className="club-setup-header">
          <h1>Club Setup Wizard</h1>
          <p>Let’s get your club ready in a few quick steps.</p>
          <div className="club-setup-steps">
            <div className={`step-dot ${step >= 1 ? "active" : ""}`}>1</div>
            <div className={`step-dot ${step >= 2 ? "active" : ""}`}>2</div>
            <div className={`step-dot ${step >= 3 ? "active" : ""}`}>3</div>
          </div>
        </div>

        {step === 1 && (
          <div className="club-setup-body">
            <h2>Step 1 — Club Details</h2>

            <label className="field-label">
              Club Name
              <input
                type="text"
                value={clubName}
                onChange={(e) => setClubName(e.target.value)}
                placeholder="e.g., Scottsdale United FC"
              />
            </label>

            <label className="field-label">
              Season (optional)
              <input
                type="text"
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                placeholder="e.g., Spring 2025"
              />
            </label>

            <label className="field-label">
              Age Groups (optional)
              <input
                type="text"
                value={ageGroups}
                onChange={(e) => setAgeGroups(e.target.value)}
                placeholder="e.g., U8, U10, U12, U14"
              />
            </label>

            {error && <div className="error-box">{error}</div>}

            <div className="wizard-actions">
              <button
                className="primary-btn"
                onClick={handleCreateClub}
                disabled={!clubName || saving}
              >
                {saving ? "Creating club..." : "Save and continue"}
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="club-setup-body">
            <h2>Step 2 — Import Teams via CSV</h2>
            <p className="helper-text">
              Upload a CSV with columns:
              <br />
              <code>
                team_name, age_group, season, coach_email, coach_name
              </code>
            </p>

            <input type="file" accept=".csv" onChange={handleCsvUpload} />

            {csvError && <div className="error-box">{csvError}</div>}

            {csvTeams.length > 0 && (
              <div className="csv-preview">
                <h3>Preview ({csvTeams.length} rows)</h3>
                <table>
                  <thead>
                    <tr>
                      <th>Team Name</th>
                      <th>Age Group</th>
                      <th>Season</th>
                      <th>Coach Email</th>
                      <th>Coach Name</th>
                    </tr>
                  </thead>
                  <tbody>
                    {csvTeams.slice(0, 5).map((row, idx) => (
                      <tr key={idx}>
                        <td>{row.team_name}</td>
                        <td>{row.age_group}</td>
                        <td>{row.season}</td>
                        <td>{row.coach_email}</td>
                        <td>{row.coach_name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {csvTeams.length > 5 && (
                  <p className="helper-text">
                    Showing first 5 rows of {csvTeams.length}.
                  </p>
                )}
              </div>
            )}

            <div className="wizard-actions">
              <button className="secondary-btn" onClick={back} disabled={saving}>
                Back
              </button>
              <button
                className="primary-btn"
                onClick={handleImportTeams}
                disabled={csvTeams.length === 0 || saving}
              >
                {saving ? "Importing teams..." : "Import and continue"}
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="club-setup-body">
            <h2>Step 3 — All Set</h2>
            <p>
              Your club has been created and teams have been imported. Coaches
              are associated with their teams and ready to log in.
            </p>
            <p>
              You can now view your{" "}
              <strong>Director Command Center</strong> with live SHS metrics as
              data starts flowing in.
            </p>

            <div className="wizard-actions">
              <button className="primary-btn" onClick={handleFinish}>
                Go to Director Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
