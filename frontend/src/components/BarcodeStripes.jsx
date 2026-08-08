/**
 * BarcodeStripes
 * ----------------
 * A decorative, randomly-weighted barcode pattern used as the project's
 * signature visual motif (echoing the product barcodes MID reads).
 * Purely presentational — not a real scannable barcode.
 */
export default function BarcodeStripes({ className = "", seed = 1 }) {
  // Deterministic pseudo-random bar widths so the pattern looks organic
  // but stays stable across re-renders.
  const bars = [];
  let value = seed * 9301 + 49297;
  const count = 60;
  for (let i = 0; i < count; i++) {
    value = (value * 9301 + 49297) % 233280;
    const width = 1 + (value % 4);
    bars.push(width);
  }

  let x = 0;
  const rects = bars.map((w, i) => {
    const rect = (
      <rect
        key={i}
        x={x}
        y={0}
        width={w}
        height={100}
        fill={i % 5 === 0 ? "currentColor" : "currentColor"}
        opacity={i % 3 === 0 ? 0.9 : 0.35}
      />
    );
    x += w + 2;
    return rect;
  });

  return (
    <svg
      viewBox={`0 0 ${x} 100`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      {rects}
    </svg>
  );
}
