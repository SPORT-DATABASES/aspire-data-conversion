"use client";

import { useState } from "react";
import Papa from "papaparse";
import BackButton from "@/components/BackButton";
import FileUploader from "@/components/FileUploader";
import DataPreview from "@/components/DataPreview";
import { processValdCSV, type ValdRow } from "@/lib/vald-105";

const CONTROLLER_OPTIONS = [
  "Jack Andrew",
  "Alexander Johan Daalhuizen",
  "Kenneth Mcmillan",
];

const TEAM_OPTIONS = [
  "Development 1",
  "Development 2",
  "Development 3",
  "Sprints",
  "Jumps",
  "Throws",
  "Endurance",
];

export default function Vald105Page() {
  const [csvText, setCsvText] = useState<string>("");
  const [controller, setController] = useState(CONTROLLER_OPTIONS[0]);
  const [team, setTeam] = useState(TEAM_OPTIONS[0]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<ValdRow[]>([]);
  const [hasFile, setHasFile] = useState(false);

  const handleFiles = async (files: File[]) => {
    if (files.length === 0) return;
    const text = await files[0].text();
    setCsvText(text);
    setHasFile(true);
    setRows([]);
  };

  const handleTransform = () => {
    if (!csvText) return;
    const result = processValdCSV(csvText, controller, team);
    setHeaders(result.headers);
    setRows(result.rows);
  };

  const handleDownload = () => {
    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `VALD_105_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="max-w-5xl mx-auto px-6 py-8">
      <BackButton />

      <h1 className="text-2xl font-bold text-aspire-blue mb-1">
        VALD 10/5 (CMJ) Converter
      </h1>
      <p className="text-sm text-aspire-gray mb-6">
        Upload a VALD CSV export. Drops unwanted columns, renames fields, adds
        metadata (controller, team), groups time per athlete, and exports for
        Smartabase.
      </p>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-aspire-dark mb-1">
            Controller
          </label>
          <select
            value={controller}
            onChange={(e) => setController(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-aspire-blue/30"
          >
            {CONTROLLER_OPTIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-aspire-dark mb-1">
            Team
          </label>
          <select
            value={team}
            onChange={(e) => setTeam(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-aspire-blue/30"
          >
            {TEAM_OPTIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      </div>

      <FileUploader
        accept=".csv"
        onFiles={handleFiles}
        label="Upload VALD CSV export"
      />

      <button
        onClick={handleTransform}
        disabled={!hasFile}
        className="mt-4 px-6 py-2.5 bg-aspire-blue text-white rounded-lg text-sm font-medium hover:bg-aspire-blue/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Transform
      </button>

      {rows.length > 0 && (
        <>
          <DataPreview headers={headers} rows={rows} />
          <button
            onClick={handleDownload}
            className="mt-4 px-6 py-2.5 bg-aspire-gold text-white rounded-lg text-sm font-medium hover:bg-aspire-gold/90 transition-colors"
          >
            Download CSV
          </button>
        </>
      )}
    </main>
  );
}
