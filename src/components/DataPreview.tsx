"use client";

interface DataPreviewProps {
  headers: string[];
  rows: Record<string, unknown>[];
  maxRows?: number;
}

export default function DataPreview({
  headers,
  rows,
  maxRows = 50,
}: DataPreviewProps) {
  const displayRows = rows.slice(0, maxRows);

  if (rows.length === 0) return null;

  return (
    <div className="mt-6">
      <p className="text-sm text-aspire-gray mb-2">
        Showing {displayRows.length} of {rows.length} rows
      </p>
      <div className="overflow-auto rounded-lg border border-gray-200 max-h-96">
        <table className="min-w-full text-xs">
          <thead className="bg-aspire-blue text-white sticky top-0">
            <tr>
              {headers.map((h) => (
                <th
                  key={h}
                  className="px-3 py-2 text-left font-medium whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {displayRows.map((row, i) => (
              <tr
                key={i}
                className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
              >
                {headers.map((h) => (
                  <td
                    key={h}
                    className="px-3 py-1.5 whitespace-nowrap"
                  >
                    {row[h] != null ? String(row[h]) : ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
