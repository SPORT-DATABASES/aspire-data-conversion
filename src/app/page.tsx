import Link from "next/link";
import { FileSpreadsheet, ArrowRightLeft, FlaskConical } from "lucide-react";

const converters = [
  {
    title: "Iso Leg Press",
    description:
      "Parse force plate text exports and calculate max resultant force per trial.",
    href: "/iso-leg-press",
    icon: FlaskConical,
    inputFormat: "TXT",
    outputFormat: "XLSX",
  },
  {
    title: "VALD 10/5 (CMJ)",
    description:
      "Transform VALD ForceFrame exports: drop/rename columns, add metadata, time grouping.",
    href: "/vald-105",
    icon: ArrowRightLeft,
    inputFormat: "CSV",
    outputFormat: "CSV",
  },
  {
    title: "ForceDeck CMJ",
    description:
      "Map ForceDeck test results to Smartabase format with unit conversions (ms/cm to s/m).",
    href: "/forcedecks-cmj",
    icon: FileSpreadsheet,
    inputFormat: "XLSX",
    outputFormat: "CSV",
  },
];

export default function Home() {
  return (
    <main className="max-w-5xl mx-auto px-6 py-12">
      <header className="text-center mb-12">
        <h1 className="text-3xl font-bold text-aspire-blue">
          Aspire Data Conversion
        </h1>
        <p className="text-aspire-gray mt-2">
          Sports science data transformation tools
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        {converters.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="group block rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-aspire-gold transition-all"
          >
            <c.icon className="w-8 h-8 text-aspire-blue mb-4 group-hover:text-aspire-gold transition-colors" />
            <h2 className="text-lg font-semibold text-aspire-dark mb-2">
              {c.title}
            </h2>
            <p className="text-sm text-aspire-gray mb-4 leading-relaxed">
              {c.description}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono bg-aspire-blue/10 text-aspire-blue px-2 py-0.5 rounded">
                {c.inputFormat}
              </span>
              <span className="text-xs text-aspire-gray">&rarr;</span>
              <span className="text-xs font-mono bg-aspire-gold/20 text-aspire-dark px-2 py-0.5 rounded">
                {c.outputFormat}
              </span>
            </div>
          </Link>
        ))}
      </div>

      <footer className="text-center mt-16 text-xs text-aspire-gray">
        Aspire Academy &middot; Sports Science
      </footer>
    </main>
  );
}
