import React, { useState } from "react";
import Papa from "papaparse";

// -----------------------------
// Canonical Age Groups + Gender
// -----------------------------
const AGE_GROUPS = [
  "U8", "U9",
  "U10", "U11",
  "U12", "U13",
  "U14", "U15",
  "U16", "U17",
  "U18", "U19"
];

const GENDER_OPTIONS = ["boys", "girls"];

// -----------------------------
// CSV Schema Definition
// -----------------------------
const TEAM_SCHEMA = {
  required: ["team_name", "age_group", "gender", "season", "club_id"],
  allowedAgeGroups: AGE_GROUPS,
  allowedGenders: GENDER_OPTIONS
};

// -----------------------------
// CSV Parser
// -----------------------------
const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data),
      error: (err) => reject(err),
    });
  });
};

// -----------------------------
// Validator Engine
// -----------------------------
const validateCSV = (rows, schema, directorClubId) => {
  const errors = [];

  if (!rows || rows.length === 0) {
    errors.push("CSV is empty or unreadable.");
    return errors;
  }

  // Validate required columns
  schema.required.forEach((col) => {
    if (!(col in rows[0])) {
      errors.push(`Missing required column: ${col}`);
    }
  });

  // Validate each row
  rows.forEach((row, index) => {
    const rowNum = index + 1;

    // Normalize whitespace
    Object.keys(row).forEach((key) => {
      if (typeof row[key] === "string") {
        row[key] = row[key].trim();
      }
    });

    // Required fields
    schema.required.forEach((col) => {
      if (!row[col] || row[col].trim() === "") {
        errors.push(`Row ${rowNum}: ${col} is required`);
      }
    });

    // Normalize age group
    if (row.age_group) {
      row.age_group = row.age_group.toUpperCase().trim();
    }

    // Age group validation
    if (!schema.allowedAgeGroups.includes(row.age_group)) {
      errors.push(
        `Row ${rowNum}: age_group must be one of ${schema.allowedAgeGroups.join(", ")}`
      );
    }

    // Normalize gender
    if (row.gender) {
      row.gender = row.gender.toLowerCase().trim();
    }

    // Gender validation
    if (!schema.allowedGenders.includes(row.gender)) {
      errors.push(
        `Row ${rowNum}: gender must be one of ${schema.allowedGenders.join(", ")}`
      );
    }

    // Season validation (must be YYYY)
    if (!/^\d{4}$/.test(row.season)) {
      errors.push(`Row ${rowNum}: season must be a 4-digit year (e.g., 2026)`);
    }

    // Club ID validation
    if (row.club_id !== directorClubId) {
      errors.push(
        `Row ${rowNum}: club_id does not match your club (${directorClubId})`
      );
    }
  });

  // Duplicate team names (case-insensitive)
  const names = rows.map((r) => r.team_name.toLowerCase());
  const duplicates = names.filter((name, i) => names.indexOf(name) !== i);

  if (duplicates.length > 0) {
    errors.push(`Duplicate team_name values: ${duplicates.join(", ")}`);
  }

  return errors;
};

// -----------------------------
// CSV Template Download
// -----------------------------
const downloadTemplate = (directorClubId) => {
  const template = [
    ["team_name", "age_group", "gender", "season", "club_id"],
    ["Example Team", "U12", "boys", "2026", directorClubId],
  ];

  const csv = Papa.unparse(template);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "teams_template.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// -----------------------------
// Main Component
// -----------------------------
export default function TeamsUpload({ directorClubId, onUploadSuccess, onStepComplete }) {
  const [validationErrors, setValidationErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setValidationErrors([]);

    try {
      const rows = await parseCSV(file);
      const errors = validateCSV(rows, TEAM_SCHEMA, directorClubId);

      if (errors.length > 0) {
        setValidationErrors(errors);
        setLoading(false);
        return;
      }

      // Upload to Supabase
      const { error } = await window.supabase
        .from("teams")
        .insert(rows);

      if (error) {
        setValidationErrors([error.message]);
      } else {
        onUploadSuccess?.();
        onStepComplete?.();
      }
    } catch (err) {
      setValidationErrors([err.message]);
    }

    setLoading(false);
  };

  return (
    <div className="teams-upload-container">
      <h2>Upload Teams CSV</h2>

      <button onClick={() => downloadTemplate(directorClubId)}>
        Download CSV Template
      </button>

      <input
        type="file"
        accept=".csv"
        onChange={handleFileUpload}
        disabled={loading}
      />

      {loading && <p>Validating…</p>}

      {validationErrors.length > 0 && (
        <div className="error-box">
          <h3>We found issues in your CSV:</h3>
          <ul>
            {validationErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
