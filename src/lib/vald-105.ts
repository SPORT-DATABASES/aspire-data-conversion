import Papa from "papaparse";

const COLUMNS_TO_DROP = [
  "Tf+Tc",
  "PPO / Total mass",
  "Tf\\Tc",
  "Height",
  "Rsi",
  "Ppo",
  "LegStiffness",
  "Impulse",
  "DeviceCount",
  "Total",
];

const COLUMNS_TO_RENAME: Record<string, string> = {
  GivenName: "Given Name",
  FamilyName: "Family Name",
  JumpIndex: "Jump index",
  ContactTime: "Contact time",
  FlightTime: "Flight time",
};

export interface ValdRow {
  [key: string]: string | number | null;
}

export function processValdCSV(
  csvText: string,
  controller: string,
  team: string
): { headers: string[]; rows: ValdRow[] } {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  const data = parsed.data;

  // Drop columns
  for (const row of data) {
    for (const col of COLUMNS_TO_DROP) {
      delete row[col];
    }
  }

  // Rename columns
  const renamedData = data.map((row) => {
    const newRow: Record<string, string> = {};
    for (const [key, value] of Object.entries(row)) {
      const newKey = COLUMNS_TO_RENAME[key] || key;
      newRow[newKey] = value;
    }
    return newRow;
  });

  // Add duplicate and metadata columns
  for (const row of renamedData) {
    row["First Name"] = row["Given Name"] || "";
    row["Last Name"] = row["Family Name"] || "";
    row["Controller"] = "";
    row["Team"] = "";
    row["Start mode"] = "";
    row["Mass unit"] = "";
    row["Height Unit"] = "";
    row["Testing Type"] = "";
    row["External mass"] = "";
    row["Drop height"] = "";

    // Populate based on non-empty Date
    if (row["Date"]) {
      row["Mass unit"] = "Kilogram";
      row["Height Unit"] = "Centimetre";
      row["Testing Type"] = "Testing";
    }
  }

  // Time grouping: find min time per athlete, replace all their times with it
  // Parse time strings to comparable values
  const athleteMinTime: Record<string, string> = {};
  for (const row of renamedData) {
    const key = `${row["First Name"]}|||${row["Last Name"]}`;
    const timeStr = row["Time"] || "";
    if (timeStr) {
      // Parse "HH:MM AM/PM" format
      const parsed = parseTime12h(timeStr);
      if (parsed !== null) {
        const existing = athleteMinTime[key];
        if (!existing || parsed < parseTime12h(existing)!) {
          athleteMinTime[key] = timeStr;
        }
      }
    }
  }

  // Replace times with min time and format as HH:MM
  for (const row of renamedData) {
    const key = `${row["First Name"]}|||${row["Last Name"]}`;
    const minTimeStr = athleteMinTime[key];
    if (minTimeStr) {
      const minutes = parseTime12h(minTimeStr);
      if (minutes !== null) {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        row["Time"] = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      }
    }

    row["Controller"] = controller;
    row["Team"] = team;
  }

  // Add index column
  const finalRows: ValdRow[] = renamedData.map((row, i) => ({
    Index: i + 1,
    ...row,
  }));

  const headers =
    finalRows.length > 0 ? Object.keys(finalRows[0]) : [];

  return { headers, rows: finalRows };
}

function parseTime12h(timeStr: string): number | null {
  // Parse "1:30 PM" or "12:00 AM" format to minutes since midnight
  const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === "AM" && hours === 12) hours = 0;
  if (period === "PM" && hours !== 12) hours += 12;
  return hours * 60 + minutes;
}
