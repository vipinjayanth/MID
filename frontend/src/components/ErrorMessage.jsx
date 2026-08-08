import { AlertTriangle, WifiOff, Clock, ServerCrash, RefreshCw } from "lucide-react";

const ERROR_CONFIG = {
  not_found: {
    icon: AlertTriangle,
    title: "Product not found",
    color: "amber",
  },
  invalid_barcode: {
    icon: AlertTriangle,
    title: "Invalid barcode",
    color: "amber",
  },
  timeout: {
    icon: Clock,
    title: "Request timed out",
    color: "red",
  },
  network: {
    icon: WifiOff,
    title: "Connection problem",
    color: "red",
  },
  server: {
    icon: ServerCrash,
    title: "Server unavailable",
    color: "red",
  },
  unknown: {
    icon: AlertTriangle,
    title: "Something went wrong",
    color: "red",
  },
};

export default function ErrorMessage({ error, onRetry }) {
  const config = ERROR_CONFIG[error?.type] || ERROR_CONFIG.unknown;
  const Icon = config.icon;

  return (
    <div className="card mx-auto max-w-lg animate-scale-in p-8 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
        <Icon size={28} />
      </div>
      <h3 className="text-lg font-bold text-slate-800">{config.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        {error?.message || "Please try again."}
      </p>
      {onRetry && (
        <button onClick={onRetry} className="btn-primary mt-6">
          <RefreshCw size={16} /> Try again
        </button>
      )}
    </div>
  );
}
