"use client";

import { Printer, Download } from "lucide-react";

export default function ReceiptActions() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex gap-3 print:hidden">
      <button
        onClick={handlePrint}
        type="button"
        className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
      >
        <Printer className="h-4 w-4" />
        Print
      </button>
      
      <button
        onClick={handlePrint}
        type="button"
        className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2 text-sm font-medium text-black transition hover:bg-emerald-300"
      >
        <Download className="h-4 w-4" />
        Save as PDF
      </button>
    </div>
  );
}