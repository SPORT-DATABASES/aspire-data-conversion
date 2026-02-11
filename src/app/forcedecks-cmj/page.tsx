"use client";

import { useState } from "react";
import Papa from "papaparse";
import BackButton from "@/components/BackButton";
import FileUploader from "@/components/FileUploader";
import DataPreview from "@/components/DataPreview";
import {
  processForceDeckExcel,
  type ForceDecksRow,
} from "@/lib/forcedecks-cmj";

export default function ForceDecksCMJPage() {
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<ForceDecksRow[]>([]);
  const [fileData, setFileData] = useState<ArrayBuffer | null>(null);
  const [hasFile, setHasFile] = useState(false);
  const [error, setError] = useState<string>("");

  const handleFiles = async (files: File[]) => {
    if (files.length === 0) return;
    const buffer = await files[0].arrayBuffer();
    setFileData(buffer);
    setHasFile(true);
    setRows([]);
    setError("");
  };

  const handleTransform = () => {
    if (!fileData) return;
    try {
      const result = processForceDeckExcel(fileData);
      setHeaders(result.headers);
      setRows(result.rows);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process file");
    }
  };

  const handleDownload = () => {
    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ForceDecks_Smartabase_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="max-w-5xl mx-auto px-6 py-8">
      <BackButton />

      <h1 className="text-2xl font-bold text-aspire-blue mb-1">
        ForceDeck CMJ &rarr; Smartabase
      </h1>
      <p className="text-sm text-aspire-gray mb-6">
        Upload a ForceDeck Excel export (.xlsx). Reads the &ldquo;ForceDecks
        Test Results&rdquo; sheet, maps ~30 columns to Smartabase format, and
        converts units (ms&rarr;s, cm&rarr;m).
      </p>

      <FileUploader
        accept=".xlsx,.xls"
        onFiles={handleFiles}
        label="Upload ForceDeck Excel file (.xlsx)"
      />

      <button
        onClick={handleTransform}
        disabled={!hasFile}
        className="mt-4 px-6 py-2.5 bg-aspire-blue text-white rounded-lg text-sm font-medium hover:bg-aspire-blue/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Transform
      </button>

      {error && (
        <p className="mt-3 text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2">
          {error}
        </p>
      )}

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
