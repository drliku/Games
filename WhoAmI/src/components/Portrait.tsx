import { motion } from "framer-motion";
import { Landmark } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface PortraitProps {
  src: string;
  name: string;
  className?: string;
  /** Load immediately instead of lazily (for above-the-fold images). */
  eager?: boolean;
}

function initials(name: string) {
  const parts = name.replace(/[^\p{L}\s]/gu, "").split(/\s+/).filter(Boolean);
  const picked = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
  return picked.map((p) => p[0]!.toUpperCase()).join("");
}

/** Image with a shimmer placeholder and an illustrated monogram fallback. */
export function Portrait({ src, name, className = "", eager = false }: PortraitProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(src ? "loading" : "error");
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setStatus(src ? "loading" : "error");
  }, [src]);

  // Cached images can finish loading before React attaches the handler.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) setStatus(img.naturalWidth > 0 ? "loaded" : "error");
  }, [src]);

  return (
    <div className={`relative overflow-hidden bg-surface-2 ${className}`}>
      {status === "loading" && <div className="shimmer absolute inset-0" aria-hidden />}

      {status === "error" ? (
        <div
          role="img"
          aria-label={`Illustration for ${name}`}
          className="paper-grain absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-accent-soft to-surface-2"
        >
          <Landmark className="h-8 w-8 text-accent/70" aria-hidden />
          <span className="font-display text-5xl font-semibold text-accent-ink">{initials(name)}</span>
        </div>
      ) : (
        <motion.img
          ref={imgRef}
          src={src}
          alt={`Portrait of ${name}`}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          initial={false}
          animate={{ opacity: status === "loaded" ? 1 : 0, scale: status === "loaded" ? 1 : 1.03 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
      )}
    </div>
  );
}
