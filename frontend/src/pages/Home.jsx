import { useNavigate } from "react-router-dom";
import Hero from "../components/Hero.jsx";
import BarcodeScanner from "../components/BarcodeScanner.jsx";
import ManualInput from "../components/ManualInput.jsx";
import { ScanLine, Languages, Table2 } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();

  const handleBarcodeReady = (barcode) => {
    const clean = barcode.replace(/\D/g, "");
    if (clean) {
      navigate(`/product/${clean}`);
    }
  };

  return (
    <div>
      <Hero />

      <section className="mx-auto -mt-12 max-w-6xl px-5 pb-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <BarcodeScanner onDetected={handleBarcodeReady} />
          <ManualInput onSubmit={handleBarcodeReady} isLoading={false} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-center font-display text-2xl font-bold text-slate-800">
          How MID works
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500">
          Three simple steps stand between you and a fully translated
          nutrition label.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {[
            {
              icon: ScanLine,
              title: "Scan or type",
              text: "Use your camera or type the barcode printed on the product.",
            },
            {
              icon: Table2,
              title: "Fetch the label",
              text: "MID pulls verified product & nutrition data from Open Food Facts.",
            },
            {
              icon: Languages,
              title: "Read in your language",
              text: "View the full label in English, then again fully in Arabic.",
            },
          ].map(({ icon: Icon, title, text }, idx) => (
            <div key={idx} className="card card-hover p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon size={22} />
              </div>
              <h3 className="mt-4 font-semibold text-slate-800">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
