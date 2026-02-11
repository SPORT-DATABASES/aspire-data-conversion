import * as XLSX from "xlsx";

// Column mapping from ForceDeck names to Smartabase names
const COLUMN_MAP: Record<string, string> = {
  "Jump Height (Flight Time) [cm]": "Jump Height (Flight Time)",
  "Jump Height (Imp-Mom) [cm]": "Jump Height (Imp-Mom)",
  "Braking Phase Duration [ms]": "Braking Phase Duration",
  "Propulsive Phase Duration [ms]": "Propulsive Phase Duration",
  "Contraction Time [ms]": "Contraction Time",
  "Flight Time [ms]": "Flight Time",
  "Peak Braking Force [N]": "Peak Braking Force (N)",
  "Peak Propulsive Force [N]": "Peak Propulsive Force (N)",
  "Peak Landing Force [N]": "Peak Landing Force (N)",
  "Force at Minimum Displacement [N]": "Force at Min Displacement (N)",
  "Peak Braking Velocity [m/s]": "Peak Braking Velocity (m/s)",
  "Peak Propulsive Velocity [m/s]": "Peak Propulsive Velocity (m/s)",
  "Takeoff Velocity [m/s]": "Takeoff Velocity (m/s)",
  "Peak Braking Power [W]": "Peak Braking Power (W)",
  "Peak Propulsive Power [W]": "Peak Propulsive Power (W)",
  "Peak Landing Power [W]": "Peak Landing Power (W)",
  "Braking Impulse [N s]": "Braking Net Impulse (N s)",
  "Propulsive Impulse [N s]": "Propulsive Net Impulse (N s)",
  "Braking RFD [N/s]": "Braking RFD (N/s)",
  "Propulsive RFD [N/s]": "Propulsive RFD (N/s)",
  "Countermovement Depth [cm]": "Countermovement Depth",
  "Force at Zero Velocity [N]": "Force at Zero Velocity (N)",
  "Eccentric Duration [ms]": "Eccentric Duration",
  "Concentric Duration [ms]": "Concentric Duration",
  "Eccentric Peak Force [N]": "Eccentric Peak Force (N)",
  "Concentric Peak Force [N]": "Concentric Peak Force (N)",
  "Eccentric Peak Velocity [m/s]": "Eccentric Peak Velocity (m/s)",
  "Concentric Peak Velocity [m/s]": "Concentric Peak Velocity (m/s)",
  "Eccentric Peak Power [W]": "Eccentric Peak Power (W)",
  "Concentric Peak Power [W]": "Concentric Peak Power (W)",
  "RSI-modified [m/s]": "RSI-modified (m/s)",
};

// Columns that need ms → s conversion (divide by 1000)
const MS_TO_S_COLUMNS = [
  "Flight Time",
  "Braking Phase Duration",
  "Propulsive Phase Duration",
  "Contraction Time",
  "Eccentric Duration",
  "Concentric Duration",
];

// Columns that need cm → m conversion (divide by 100)
const CM_TO_M_COLUMNS = [
  "Jump Height (Flight Time)",
  "Jump Height (Imp-Mom)",
  "Countermovement Depth",
];

export interface ForceDecksRow {
  [key: string]: string | number | null;
}

export function processForceDeckExcel(
  data: ArrayBuffer
): { headers: string[]; rows: ForceDecksRow[] } {
  const workbook = XLSX.read(data, { type: "array" });
  const sheetName = "ForceDecks Test Results";
  const sheet = workbook.Sheets[sheetName] || workbook.Sheets[workbook.SheetNames[0]];

  if (!sheet) {
    throw new Error(
      `Sheet "${sheetName}" not found. Available sheets: ${workbook.SheetNames.join(", ")}`
    );
  }

  // Read with header row at row 7 (0-indexed row 6)
  const rawData = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    range: 6,
  });

  const rows: ForceDecksRow[] = [];

  for (const raw of rawData) {
    const row: ForceDecksRow = {};

    // Split "Athlete" into First Name + Last Name
    const athlete = String(raw["Athlete"] || "");
    const nameParts = athlete.split(/\s+/);
    row["First Name"] = nameParts[0] || "";
    row["Last Name"] = nameParts.slice(1).join(" ") || "";

    // Copy date/time
    row["Date"] = raw["Date"] != null ? String(raw["Date"]) : "";
    row["Time"] = raw["Time"] != null ? String(raw["Time"]) : "";

    // Fixed values
    row["Jump Type"] = "CMJ";
    row["Load"] = "BW (hands on hips)";
    row["Measuring Option"] = "Dual Force Plates";

    // Map columns
    for (const [fdCol, sbCol] of Object.entries(COLUMN_MAP)) {
      const val = raw[fdCol];
      if (val !== undefined && val !== null && val !== "") {
        row[sbCol] = typeof val === "number" ? val : parseFloat(String(val));
        if (isNaN(row[sbCol] as number)) {
          row[sbCol] = String(val);
        }
      } else {
        row[sbCol] = null;
      }
    }

    // Unit conversions: ms → s
    for (const col of MS_TO_S_COLUMNS) {
      if (typeof row[col] === "number") {
        row[col] = Math.round(((row[col] as number) / 1000) * 10000) / 10000;
      }
    }

    // Unit conversions: cm → m
    for (const col of CM_TO_M_COLUMNS) {
      if (typeof row[col] === "number") {
        row[col] = Math.round(((row[col] as number) / 100) * 10000) / 10000;
      }
    }

    // Body weight from source
    if (raw["Body Weight [kg]"] !== undefined) {
      row["Body Weight (kg)"] =
        typeof raw["Body Weight [kg]"] === "number"
          ? (raw["Body Weight [kg]"] as number)
          : parseFloat(String(raw["Body Weight [kg]"]));
    }

    rows.push(row);
  }

  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
  return { headers, rows };
}
