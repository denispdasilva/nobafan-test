import React, { useState } from "react";
import Papa from "papaparse";

// -----------------------------
// Parents CSV Schema
// -----------------------------
const PARENT_SCHEMA = {
  required: ["parent_name", "parent_email", "player_name", "team_name", "club_id"],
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

    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.parent_email)) {
      errors.push(`Row ${rowNum}: parent_email must be a valid email`);
    }

    // Club ID validation
    if (row.club_id !== directorClubId) {
      errors.push(
        `Row ${rowNum}: club_id does not match your club (${directorClubId})`
      );
    }
  });

  // Duplicate parent emails (case-insensitive)
  const emails = rows.map((r) => r.parent_email.toLowerCase());
  const duplicates = emails.filter((email, i) => emails.indexOf(email) !== i);

  if (duplicates.length > 0) {
    errors.push(`Duplicate parent_email values: ${duplicates.join(", ")}`);
  }

  return errors;
};

// -----------------------------
// CSV Template Download
// -----------------------------
const downloadTemplate = (directorClubId) => {
  const template = [
    ["parent_name", "parent_email", "player_name", "team_name", "club_id"],
    ["Jane Doe", "parent@example.com", "Player Name", "U12 Boys Blue", directorClubId],
  ];

  const csv = Papa.unparse(template);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "parents_template.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// -----------------------------
// Main Component
// -----------------------------
export default function ParentsUpload({ directorClubId, onUploadSuccess, onStepComplete }) {
  const [validationErrors, setValidationErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setValidationErrors([]);

    try {
      const rows = await parseCSV(file);
      const errors = validateCSV(rows, PARENT_SCHEMA, directorClubId);

      if (errors.length > 0) {
        setValidationErrors(errors);
        setLoading(false);
        return;
      }

      const { error } = await window.supabase
        .from("parents")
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
    <div className="parents-upload-container">
      <h2>Upload Parents CSV</h2>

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
