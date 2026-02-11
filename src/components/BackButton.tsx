"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function BackButton() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 text-aspire-blue hover:text-aspire-gold transition-colors mb-6"
    >
      <ArrowLeft className="w-4 h-4" />
      <span className="text-sm font-medium">Back to Home</span>
    </Link>
  );
}
