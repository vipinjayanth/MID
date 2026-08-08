import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, CameraOff, ScanLine } from "lucide-react";

const SCANNER_ELEMENT_ID = "mid-barcode-scanner";

/**
 * BarcodeScanner
 * ----------------
 * Wraps html5-qrcode to provide a live camera barcode scanner.
 * Calls onDetected(barcodeValue) exactly once per successful scan.
 */
export default function BarcodeScanner({ onDetected }) {
  const scannerRef = useRef(null);
  const [isActive, setIsActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  useEffect(() => {
    return () => {
      stopScanner();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    };
  }, []);

  const startScanner = async () => {
    setCameraError(null);
    try {
      const html5Qrcode = new Html5Qrcode(SCANNER_ELEMENT_ID);
      scannerRef.current = html5Qrcode;

      await html5Qrcode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 260, height: 160 },
        },
        (decodedText) => {
          onDetected(decodedText);
          stopScanner();
        },
        () => {
          // Ignore per-frame "not found" scan errors — expected while aiming.
        }
      );
      setIsActive(true);
    } catch (err) {
      setCameraError(
        "Could not access your camera. Please allow camera permissions or enter the barcode manually below."
      );
      setIsActive(false);
    }
  };

  const stopScanner = async () => {
    const scanner = scannerRef.current;
    if (scanner) {
      try {
        const state = scanner.getState ? scanner.getState() : null;
        if (state === 2 /* SCANNING */) {
          await scanner.stop();
        }
        scanner.clear();
      } catch (_err) {
        // Scanner may already be stopped — safe to ignore.
      }
    }
    setIsActive(false);
  };

  return (
    <div className="card card-hover p-6">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <ScanLine size={18} />
        </span>
        <div>
          <h3 className="font-semibold text-slate-800">Scan with camera</h3>
          <p className="text-xs text-slate-400">Point your camera at a product barcode</p>
        </div>
      </div>

      <div
        id={SCANNER_ELEMENT_ID}
        className={`overflow-hidden rounded-xl bg-slate-900 transition-all ${
          isActive ? "h-56" : "h-0"
        }`}
      />

      {cameraError && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {cameraError}
        </p>
      )}

      <button
        type="button"
        onClick={isActive ? stopScanner : startScanner}
        className={isActive ? "btn-secondary mt-4 w-full" : "btn-primary mt-4 w-full"}
      >
        {isActive ? (
          <>
            <CameraOff size={18} /> Stop scanning
          </>
        ) : (
          <>
            <Camera size={18} /> Start camera scan
          </>
        )}
      </button>
    </div>
  );
}
