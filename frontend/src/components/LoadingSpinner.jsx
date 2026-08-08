import { ScanBarcode } from "lucide-react";

export default function LoadingSpinner({ label = "Fetching product details…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 animate-fade-in">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-brand-400 opacity-20" />
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-md">
          <ScanBarcode size={26} className="animate-pulse" />
        </span>
      </div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
}
