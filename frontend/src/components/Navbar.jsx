import { Link, useLocation } from "react-router-dom";
import { ScanBarcode } from "lucide-react";

export default function Navbar() {
  const location = useLocation();

  const linkClass = (path) =>
    `text-sm font-semibold transition-colors ${
      location.pathname === path
        ? "text-brand-700"
        : "text-slate-500 hover:text-brand-700"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
            <ScanBarcode size={20} strokeWidth={2.25} />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900">
            MID
          </span>
        </Link>

        <div className="hidden items-center gap-8 sm:flex">
          <Link to="/" className={linkClass("/")}>
            Home
          </Link>
          <a
            href="https://world.openfoodfacts.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-slate-500 transition-colors hover:text-brand-700"
          >
            Data source
          </a>
        </div>

        <Link to="/" className="btn-primary !px-4 !py-2 text-sm">
          Scan product
        </Link>
      </nav>
    </header>
  );
}
