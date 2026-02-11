"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import BackButton from "@/components/BackButton";
import FileUploader from "@/components/FileUploader";
import DataPreview from "@/components/DataPreview";
import {
  processIsoLegPressFiles,
  type IsoLegPressRow,
} from "@/lib/iso-leg-press";

export default function IsoLegPressPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<IsoLegPressRow[]>([]);
  const [processing, setProcessing] = useState(false);

  const handleTransform = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    try {
      const data = await processIsoLegPressFiles(files);
      setResults(data);
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = () => {
    const ws = XLSX.utils.json_to_sheet(results);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Results");
    XLSX.writeFile(wb, "Iso_Leg_Press_Results.xlsx");
  };

  const headers = results.length > 0 ? Object.keys(results[0]) : [];

  return (
    <main className="max-w-4xl mx-auto px-6 py-8">
      <BackButton />

      <h1 className="text-2xl font-bold text-aspire-blue mb-1">
        Iso Leg Press Converter
      </h1>
      <p className="text-sm text-aspire-gray mb-6">
        Upload force plate .txt exports. Extracts name &amp; trial from
        filename (Name_Trial.txt), calculates max resultant force
        (&radic;(Fx&sup2; + Fz&sup2;)), and exports to Excel.
      </p>

      <FileUploader
        accept=".txt"
        multiple
        onFiles={setFiles}
        label="Upload .txt force plate files"
      />

      <button
        onClick={handleTransform}
        disabled={files.length === 0 || processing}
        className="mt-4 px-6 py-2.5 bg-aspire-blue text-white rounded-lg text-sm font-medium hover:bg-aspire-blue/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {processing ? "Processing..." : "Transform"}
      </button>

      {results.length > 0 && (
        <>
          <DataPreview headers={headers} rows={results} />
          <button
            onClick={handleDownload}
            className="mt-4 px-6 py-2.5 bg-aspire-gold text-white rounded-lg text-sm font-medium hover:bg-aspire-gold/90 transition-colors"
          >
            Download Excel (.xlsx)
          </button>
        </>
      )}
    </main>
  );
}
