import { Languages, ScanLine, Sparkles } from "lucide-react";
import BarcodeStripes from "./BarcodeStripes.jsx";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-800 via-brand-700 to-brand-600">
      {/* Signature barcode motif, faded into the gradient */}
      <BarcodeStripes
        seed={7}
        className="pointer-events-none absolute inset-y-0 right-0 h-full w-2/3 text-white opacity-[0.08]"
      />
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-accent-500 opacity-20 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-5 py-20 sm:py-28">
        <div className="max-w-2xl animate-fade-in">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-white ring-1 ring-inset ring-white/20">
            <Sparkles size={14} className="text-accent-400" />
            One scan. Two languages. Full nutrition label.
          </span>

          <h1 className="mt-6 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            Know exactly what&apos;s
            <br />
            in every product.
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-brand-50/90">
            MID scans any product barcode and instantly displays its full
            ingredient list and nutrition facts — in clean English, and in
            fully translated Arabic — sourced live from Open Food Facts.
          </p>

          <div className="mt-8 flex flex-wrap gap-6 text-sm text-brand-50/80">
            <div className="flex items-center gap-2">
              <ScanLine size={18} className="text-accent-400" />
              Live camera scanning
            </div>
            <div className="flex items-center gap-2">
              <Languages size={18} className="text-accent-400" />
              English ⇄ Arabic display
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
