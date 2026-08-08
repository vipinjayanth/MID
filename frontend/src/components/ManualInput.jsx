import { useState } from "react";
import { Keyboard, Search } from "lucide-react";

export default function ManualInput({ onSubmit, isLoading }) {
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);

  const isValid = /^\d{6,14}$/.test(value.trim());

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    onSubmit(value.trim());
  };

  return (
    <div className="card card-hover p-6">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-50 text-accent-600">
          <Keyboard size={18} />
        </span>
        <div>
          <h3 className="font-semibold text-slate-800">Enter barcode manually</h3>
          <p className="text-xs text-slate-400">Type the numbers printed under the barcode</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          inputMode="numeric"
          placeholder="e.g. 3017620422003"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => setTouched(true)}
          className="input-field"
          aria-label="Product barcode"
        />
        {touched && !isValid && (
          <p className="text-xs text-red-500">
            Please enter a valid barcode (6–14 digits).
          </p>
        )}
        <button type="submit" disabled={isLoading} className="btn-primary w-full">
          <Search size={18} />
          {isLoading ? "Looking up product…" : "Look up product"}
        </button>
      </form>
    </div>
  );
}
