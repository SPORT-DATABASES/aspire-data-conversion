import * as XLSX from "xlsx";

// Column mapping: ForceDeck source column -> Smartabase output column
// Matches the original Streamlit app exactly
const COLUMN_MAP: Record<string, string> = {
  "Trial": "Jump",
  "Effective Drop [cm]": "Effective Drop Height",
  "Contact Time [ms]": "Contact Time",
  "Flight Time [ms]": "Flight Time",
  "Jump Height (Imp-Dis) [cm]": "Height(imp)",
  "Jump Height (Flight Time) [cm]": "Height(tof)",
  "Eccentric Peak Power [W]": "Peak ECC",
  "Peak Power [W]": "Peak CON",
  "Active Stiffness [N/m]": "Vertical Stiffness",
  "Takeoff Peak Force (Right) [N]": "Peak Force (R)",
  "Takeoff Peak Force (Left) [N]": "Peak Force (L)",
  "Eccentric Mean Force (Right) [N]": "Ave ECC Force (R)",
  "Eccentric Mean Force (Left) [N]": "Ave ECC Force (L)",
  "Concentric Mean Force (Right) [N]": "Ave CON Force (R)",
  "Concentric Mean Force (Left) [N]": "Ave CON Force (L)",
  "Concentric Duration [ms]": "Concentric Duration [ms]",
  "RSI (Flight Time/Contact Time)": "RSI (Flight Time/Contact Time)",
  "Positive Takeoff Impulse [N s]": "Positive Takeoff Impulse [Ns]",
  "Force at Zero Velocity [N]": "Force at Zero Velocity [N]",
  "Flight Time:Contraction Time": "FlightTime:Eccentric Duration",
  "Contraction Time [ms]": "Contraction Time [ms]",
  "Eccentric Peak Velocity [m/s]": "Eccentric Peak Velocity [m/s]",
  "Countermovement Depth [cm]": "Countermovement Depth [cm]",
  "Drop Height [cm]": "Drop Height [cm]",
  "Concentric Peak Force [N]": "Concentric Peak Force [N]",
};

// Eccentric Deceleration Impulse has two possible source column names
const ECCENTRIC_DECEL_COLS = [
  "Eccentric Deceleration Impulse [Ns]",
  "Eccentric Deceleration Impulse [N s]",
];

// Columns that need ms -> s conversion (divide by 1000)
const MS_TO_S_COLUMNS = ["Flight Time", "Contraction Time [ms]"];

// Columns that need cm -> m conversion (divide by 100)
const CM_TO_M_COLUMNS = ["Height(imp)", "Height(tof)"];

// Output column order - matches Streamlit exactly
const OUTPUT_COLUMNS = [
  "First Name",
  "Last Name",
  "Date",
  "Time",
  "Jump Type",
  "Body Weight (N)",
  "Load",
  "Measuring Option",
  "Jump",
  "Effective Drop Height",
  "Contact Time",
  "Flight Time",
  "Height(imp)",
  "Height(tof)",
  "Peak ECC",
  "Peak CON",
  "Vertical Stiffness",
  "Peak Force (R)",
  "Peak Force (L)",
  "Ave ECC Force (R)",
  "Ave ECC Force (L)",
  "Ave CON Force (R)",
  "Ave CON Force (L)",
  "Concentric Duration [ms]",
  "Positive Takeoff Impulse [Ns]",
  "Force at Zero Velocity [N]",
  "FlightTime:Eccentric Duration",
  "Contraction Time [ms]",
  "Eccentric Peak Velocity [m/s]",
  "Eccentric Deceleration Impulse [Ns]",
  "Countermovement Depth [cm]",
  "Drop Height [cm]",
  "Concentric Peak Force [N]",
  "Testing Type",
];

export interface ForceDecksRow {
  [key: string]: string | number | null;
}

export function processForceDeckExcel(
  data: ArrayBuffer,
  testingType: string
): { headers: string[]; rows: ForceDecksRow[] } {
  const workbook = XLSX.read(data, { type: "array", cellDates: true });
  const sheetName = "ForceDecks Test Results";
  const sheet =
    workbook.Sheets[sheetName] || workbook.Sheets[workbook.SheetNames[0]];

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

    // Split "Athlete" into First Name + Last Name (split on first space only, like Streamlit n=1)
    const athlete = String(raw["Athlete"] || "");
    const spaceIdx = athlete.indexOf(" ");
    if (spaceIdx !== -1) {
      row["First Name"] = athlete.slice(0, spaceIdx);
      row["Last Name"] = athlete.slice(spaceIdx + 1);
    } else {
      row["First Name"] = athlete || "N/A";
      row["Last Name"] = "N/A";
    }

    // Process "Test Date" into Date and Time
    // With cellDates: true, xlsx.js gives us JS Date objects
    const testDate = raw["Test Date"];
    if (testDate instanceof Date && !isNaN(testDate.getTime())) {
      const yyyy = testDate.getFullYear();
      const mm = String(testDate.getMonth() + 1).padStart(2, "0");
      const dd = String(testDate.getDate()).padStart(2, "0");
      row["Date"] = `${yyyy}-${mm}-${dd}`;
      const hh = String(testDate.getHours()).padStart(2, "0");
      const min = String(testDate.getMinutes()).padStart(2, "0");
      row["Time"] = `${hh}:${min}`;
    } else if (testDate != null) {
      const d = new Date(String(testDate));
      if (!isNaN(d.getTime())) {
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        row["Date"] = `${yyyy}-${mm}-${dd}`;
        row["Time"] = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      } else {
        row["Date"] = "";
        row["Time"] = "";
      }
    } else {
      row["Date"] = "";
      row["Time"] = "";
    }

    // Fixed values
    row["Jump Type"] = "CMJ";
    row["Load"] = "BW (hands on hips)";
    row["Measuring Option"] = "Dual Force Plates";

    // Body Weight in Newtons (kg * 9.81) - no rounding, matches Streamlit
    const bwKg = raw["Body Weight [kg]"];
    if (bwKg !== undefined && bwKg !== null && bwKg !== "") {
      const kg = typeof bwKg === "number" ? bwKg : parseFloat(String(bwKg));
      row["Body Weight (N)"] = isNaN(kg) ? null : kg * 9.81;
    } else {
      row["Body Weight (N)"] = null;
    }

    // Map all standard columns - null for missing (matches Streamlit NaN -> empty in CSV)
    for (const [fdCol, sbCol] of Object.entries(COLUMN_MAP)) {
      const val = raw[fdCol];
      if (val !== undefined && val !== null && val !== "") {
        const num = typeof val === "number" ? val : parseFloat(String(val));
        row[sbCol] = isNaN(num) ? String(val) : num;
      } else {
        row[sbCol] = null;
      }
    }

    // Eccentric Deceleration Impulse - try both possible source column names
    let eccentricDecel: unknown = null;
    for (const col of ECCENTRIC_DECEL_COLS) {
      if (raw[col] !== undefined && raw[col] !== null && raw[col] !== "") {
        eccentricDecel = raw[col];
        break;
      }
    }
    if (eccentricDecel !== null) {
      const num =
        typeof eccentricDecel === "number"
          ? eccentricDecel
          : parseFloat(String(eccentricDecel));
      row["Eccentric Deceleration Impulse [Ns]"] = isNaN(num) ? null : num;
    } else {
      row["Eccentric Deceleration Impulse [Ns]"] = null;
    }

    // Unit conversions: ms -> s (no rounding, matches Streamlit)
    for (const col of MS_TO_S_COLUMNS) {
      if (typeof row[col] === "number") {
        row[col] = (row[col] as number) / 1000;
      }
    }

    // Unit conversions: cm -> m (no rounding, matches Streamlit)
    for (const col of CM_TO_M_COLUMNS) {
      if (typeof row[col] === "number") {
        row[col] = (row[col] as number) / 100;
      }
    }

    // Testing Type from user selection
    row["Testing Type"] = testingType;

    rows.push(row);
  }

  // Enforce output column order
  const orderedRows = rows.map((row) => {
    const ordered: ForceDecksRow = {};
    for (const col of OUTPUT_COLUMNS) {
      ordered[col] = row[col] ?? null;
    }
    return ordered;
  });

  return { headers: OUTPUT_COLUMNS, rows: orderedRows };
}
