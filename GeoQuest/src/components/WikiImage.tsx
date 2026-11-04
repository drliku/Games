"use client";

import { ImageOff } from "lucide-react";
import { useEffect, useState } from "react";
import { wikiImage } from "@/lib/wiki";

interface Props {
  title: string;
  alt: string;
  width?: number;
  className?: string;
  imgClassName?: string;
  /** Called once if no photo could be loaded. */
  onUnavailable?: () => void;
  /** Hide the "no photo" placeholder (e.g. on decorative cards). */
  quietFallback?: boolean;
}

/** Shows the lead photo of a Wikipedia article (freely licensed images only). */
export function WikiImage({ title, alt, width = 960, className = "", imgClassName = "", onUnavailable, quietFallback }: Props) {
  const [src, setSrc] = useState<string | null | undefined>(undefined);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    setSrc(undefined);
    setLoaded(false);
    wikiImage(title, width).then((url) => {
      if (!alive) return;
      setSrc(url);
      if (!url) onUnavailable?.();
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, width]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {(src === undefined || (src && !loaded)) && <div className="shine absolute inset-0 bg-surface-2" />}
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => {
            setSrc(null);
            onUnavailable?.();
          }}
          className={`h-full w-full object-cover transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"} ${imgClassName}`}
        />
      )}
      {src === null && !quietFallback && (
        <div className="absolute inset-0 grid place-items-center text-muted">
          <ImageOff className="h-8 w-8" />
        </div>
      )}
    </div>
  );
}
