import { ScanBarcode, Github, Globe2 } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-10">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                <ScanBarcode size={18} />
              </span>
              <span className="font-display text-base font-bold text-slate-900">MID</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Multilingual Ingredient &amp; Nutrition Information Display — scan any
              barcode and read the full product label in English and Arabic,
              side by side.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm">
            <div>
              <h4 className="mb-3 font-semibold text-slate-800">Product</h4>
              <ul className="space-y-2 text-slate-500">
                <li>Barcode scanning</li>
                <li>Nutrition facts</li>
                <li>Arabic translation</li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 font-semibold text-slate-800">Data &amp; APIs</h4>
              <ul className="space-y-2 text-slate-500">
                <li className="flex items-center gap-1.5">
                  <Globe2 size={14} /> Open Food Facts
                </li>
                <li>Arabic Translator Service</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} MID Project. Built for educational &amp; demonstration purposes.</p>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 transition-colors hover:text-brand-600"
          >
            <Github size={14} /> Source code
          </a>
        </div>
      </div>
    </footer>
  );
}
