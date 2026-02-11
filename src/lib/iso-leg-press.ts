export interface IsoLegPressRow {
  [key: string]: string | number;
  Name: string;
  Date: string;
  Trial: string;
  Resultant_Force: number;
}

export async function processIsoLegPressFiles(
  files: File[]
): Promise<IsoLegPressRow[]> {
  const rows: IsoLegPressRow[] = [];

  for (const file of files) {
    const text = await file.text();
    const fileName = file.name;

    // Extract name and trial from filename: "Name_Trial.txt"
    const parts = fileName.replace(".txt", "").split("_");
    const namePart = parts[0] || "";
    const trialNumber = parts[1] || "";

    let fileDate = "";
    let maxForce = 0;
    let startLine = false;

    const lines = text.split(/\r?\n/);

    for (const line of lines) {
      // Extract date from "Date" line
      if (line.includes("Date")) {
        const words = line.split(/\s+/);
        const dateIdx = words.indexOf("Date");
        if (dateIdx !== -1 && words.length > dateIdx + 3) {
          // Capture Month, Day, Year (e.g., "Sep 25, 2024")
          fileDate = words
            .slice(dateIdx + 1, dateIdx + 4)
            .join(" ");
        } else {
          // Fallback: take words after "Date"
          fileDate = words.slice(1, 4).join(" ");
        }
      }

      if (startLine) {
        const lineArray = line.trim().split(/\t+/);
        if (lineArray.length >= 4) {
          const fx = parseFloat(lineArray[1]);
          const fz = parseFloat(lineArray[3]);
          if (!isNaN(fx) && !isNaN(fz)) {
            const calcForce =
              Math.round(Math.sqrt(fx ** 2 + fz ** 2) * 10) / 10;
            if (calcForce > maxForce) {
              maxForce = calcForce;
            }
          }
        }
      }

      if (line.includes("abs time")) {
        startLine = true;
      }
    }

    // Parse and reformat date to dd/mm/yyyy
    let formattedDate = fileDate;
    if (fileDate) {
      // Clean up trailing time components if present
      const dateParts = fileDate.split(/\s+/).slice(0, 3);
      const cleanDate = dateParts.join(" ").replace(/,$/, "");
      // Try parsing "Sep 25, 2024" format
      const parsed = new Date(cleanDate);
      if (!isNaN(parsed.getTime())) {
        const dd = String(parsed.getDate()).padStart(2, "0");
        const mm = String(parsed.getMonth() + 1).padStart(2, "0");
        const yyyy = parsed.getFullYear();
        formattedDate = `${dd}/${mm}/${yyyy}`;
      }
    }

    rows.push({
      Name: namePart,
      Date: formattedDate,
      Trial: trialNumber,
      Resultant_Force: maxForce,
    });
  }

  return rows;
}
