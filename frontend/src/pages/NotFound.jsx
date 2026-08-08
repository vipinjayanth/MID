import { Link } from "react-router-dom";
import { ScanBarcode, Home as HomeIcon } from "lucide-react";
import BarcodeStripes from "../components/BarcodeStripes.jsx";

export default function NotFound() {
  return (
    <div className="relative mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-5 text-center">
      <BarcodeStripes
        seed={3}
        className="pointer-events-none absolute inset-x-0 top-10 mx-auto h-24 w-64 text-slate-200"
      />
      <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <ScanBarcode size={30} />
      </div>
      <h1 className="relative mt-6 font-display text-3xl font-bold text-slate-800">
        This page doesn&apos;t scan
      </h1>
      <p className="relative mt-3 text-sm leading-relaxed text-slate-500">
        We couldn&apos;t find the page you were looking for. It may have moved,
        or the link might be incorrect.
      </p>
      <Link to="/" className="btn-primary relative mt-6">
        <HomeIcon size={16} /> Back to home
      </Link>
    </div>
  );
}
