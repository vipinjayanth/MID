import { useState } from "react";
import { ImageOff } from "lucide-react";

export default function ProductImage({ src, alt }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-56 w-full items-center justify-center rounded-xl bg-slate-100 text-slate-300">
        <ImageOff size={40} />
      </div>
    );
  }

  return (
    <div className="flex h-56 w-full items-center justify-center overflow-hidden rounded-xl bg-slate-50">
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-contain p-3 transition-transform duration-300 hover:scale-105"
        onError={() => setFailed(true)}
        loading="lazy"
      />
    </div>
  );
}
