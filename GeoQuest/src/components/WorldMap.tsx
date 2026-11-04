"use client";

import { geoGraticule10, geoNaturalEarth1, geoPath } from "d3-geo";
import { select } from "d3-selection";
import { zoom as d3zoom, zoomIdentity, zoomTransform, type ZoomBehavior, type ZoomTransform } from "d3-zoom";
import { Maximize, ZoomIn, ZoomOut } from "lucide-react";
import { memo, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { loadWorld, type CountryFeature, type MapResolution } from "@/lib/world";

const W = 960;
const H = 500;
const MAX_ZOOM = 14;

export interface WorldMapProps {
  resolution?: MapResolution;
  /** Countries shown in the highlight colour (e.g. "which country is this?"). */
  highlight?: string[];
  correct?: string[];
  wrong?: string[];
  selected?: string | null;
  /** Zoom to fit these countries; `null`/empty resets to the whole world. */
  focus?: string[] | null;
  interactive?: boolean;
  zoomable?: boolean;
  /** Show the hovered country's name (never use during a map quiz!). */
  showTooltip?: boolean;
  onCountryClick?: (id: string, name: string) => void;
  onReady?: (ids: Set<string>) => void;
  className?: string;
  ariaLabel?: string;
  /** Show the zoom buttons (pinch/scroll zoom still works without them). */
  controls?: boolean;
}

interface Shape {
  id: string;
  name: string;
  d: string;
  bounds: [[number, number], [number, number]];
  centroid: [number, number];
  /** Projected area in map units² — used to draw a marker ring on tiny countries. */
  area: number;
}

export function WorldMap({
  resolution = "50m",
  highlight,
  correct,
  wrong,
  selected,
  focus,
  interactive = false,
  zoomable = true,
  showTooltip = false,
  onCountryClick,
  onReady,
  className = "",
  ariaLabel = "World map",
  controls = true,
}: WorldMapProps) {
  const [features, setFeatures] = useState<CountryFeature[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const animRef = useRef<number | null>(null);
  const downRef = useRef<{ x: number; y: number } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<{ name: string; x: number; y: number } | null>(null);

  // Keep latest callbacks without re-running effects.
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    let alive = true;
    loadWorld(resolution)
      .then((f) => {
        if (!alive) return;
        setFeatures(f);
        onReadyRef.current?.(new Set(f.map((x) => x.id).filter(Boolean)));
      })
      .catch((e: unknown) => alive && setError(e instanceof Error ? e.message : "Could not load the map."));
    return () => {
      alive = false;
    };
  }, [resolution]);

  const { shapes, sphere, graticule } = useMemo(() => {
    const projection = geoNaturalEarth1().fitExtent(
      [
        [6, 6],
        [W - 6, H - 6],
      ],
      { type: "Sphere" },
    );
    const path = geoPath(projection);
    const shapes: Shape[] = (features ?? []).map((f) => ({
      id: f.id,
      name: f.name,
      d: path(f.feature) ?? "",
      bounds: path.bounds(f.feature) as Shape["bounds"],
      centroid: path.centroid(f.feature) as [number, number],
      area: path.area(f.feature),
    }));
    return { shapes, sphere: path({ type: "Sphere" }) ?? "", graticule: path(geoGraticule10()) ?? "" };
  }, [features]);

  const byId = useMemo(() => {
    const m = new Map<string, Shape>();
    for (const s of shapes) if (s.id && !m.has(s.id)) m.set(s.id, s);
    return m;
  }, [shapes]);

  // ── Zoom & pan ────────────────────────────────────────
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !zoomable) return;
    const behaviour = d3zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, MAX_ZOOM])
      .translateExtent([
        [0, 0],
        [W, H],
      ])
      .extent([
        [0, 0],
        [W, H],
      ])
      .on("zoom", (event: { transform: ZoomTransform }) => {
        gRef.current?.setAttribute("transform", event.transform.toString());
      });
    zoomRef.current = behaviour;
    const sel = select(svg);
    sel.call(behaviour).on("dblclick.zoom", null);
    return () => {
      sel.on(".zoom", null);
      zoomRef.current = null;
    };
  }, [zoomable]);

  const animateTo = useCallback((target: ZoomTransform, duration = 650) => {
    const svg = svgRef.current;
    const behaviour = zoomRef.current;
    if (!svg || !behaviour) return;
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const start = zoomTransform(svg);
    const t0 = performance.now();
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      const e = ease(t);
      const k = start.k + (target.k - start.k) * e;
      const x = start.x + (target.x - start.x) * e;
      const y = start.y + (target.y - start.y) * e;
      behaviour.transform(select(svg), zoomIdentity.translate(x, y).scale(k));
      if (t < 1) animRef.current = requestAnimationFrame(step);
    };
    animRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
  }, []);

  // Zoom to the focused countries whenever they change.
  const focusKey = focus?.join(",") ?? "";
  useEffect(() => {
    if (!zoomable || !shapes.length) return;
    const targets = focusKey ? focusKey.split(",").map((id) => byId.get(id)).filter((s): s is Shape => !!s) : [];
    if (!targets.length) {
      animateTo(zoomIdentity);
      return;
    }
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const s of targets) {
      // Very wide shapes (e.g. Russia, Fiji crossing the antimeridian) — just use the centroid area.
      const [[a, b], [c, d]] = s.bounds;
      x0 = Math.min(x0, a);
      y0 = Math.min(y0, b);
      x1 = Math.max(x1, c);
      y1 = Math.max(y1, d);
    }
    const dx = Math.max(x1 - x0, 24);
    const dy = Math.max(y1 - y0, 24);
    const k = Math.max(1, Math.min(8, 0.55 / Math.max(dx / W, dy / H)));
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    animateTo(zoomIdentity.translate(W / 2 - k * cx, H / 2 - k * cy).scale(k));
  }, [focusKey, byId, shapes.length, zoomable, animateTo]);

  const zoomBy = (factor: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const t = zoomTransform(svg);
    const k = Math.max(1, Math.min(MAX_ZOOM, t.k * factor));
    // Zoom around the centre of the view.
    const cx = (W / 2 - t.x) / t.k;
    const cy = (H / 2 - t.y) / t.k;
    animateTo(zoomIdentity.translate(W / 2 - k * cx, H / 2 - k * cy).scale(k), 300);
  };

  // ── Interaction ───────────────────────────────────────
  const onPointerDown = (e: ReactPointerEvent) => {
    downRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = useCallback(
    (id: string, name: string, clientX: number, clientY: number) => {
      const down = downRef.current;
      if (down && Math.hypot(clientX - down.x, clientY - down.y) > 6) return; // it was a drag
      if (id) onCountryClick?.(id, name);
    },
    [onCountryClick],
  );

  const handleHover = useCallback(
    (name: string | null, clientX: number, clientY: number) => {
      if (!showTooltip) return;
      const rect = wrapRef.current?.getBoundingClientRect();
      if (!name || !rect) return setTooltip(null);
      setTooltip({ name, x: clientX - rect.left, y: clientY - rect.top });
    },
    [showTooltip],
  );

  const status = useMemo(() => {
    const m = new Map<string, string>();
    highlight?.forEach((id) => m.set(id, "is-highlight"));
    if (selected) m.set(selected, "is-selected");
    wrong?.forEach((id) => m.set(id, "is-wrong"));
    correct?.forEach((id) => m.set(id, "is-correct"));
    return m;
  }, [highlight, correct, wrong, selected]);

  // Rings around small countries that are highlighted or marked, so they are visible.
  const rings = useMemo(() => {
    const out: { id: string; x: number; y: number; cls: string }[] = [];
    status.forEach((cls, id) => {
      const s = byId.get(id);
      if (s && s.area < 60 && Number.isFinite(s.centroid[0])) out.push({ id, x: s.centroid[0], y: s.centroid[1], cls });
    });
    return out;
  }, [status, byId]);

  return (
    <div ref={wrapRef} className={`relative overflow-hidden rounded-2xl border border-line bg-[var(--map-ocean)] ${className}`}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={ariaLabel}
        className={`block h-full w-full select-none ${zoomable ? "touch-none cursor-grab active:cursor-grabbing" : ""} ${interactive ? "geo-interactive" : ""}`}
        onPointerDown={onPointerDown}
        onPointerLeave={() => setTooltip(null)}
      >
        <g ref={gRef}>
          <path d={sphere} fill="var(--map-ocean)" />
          <path d={graticule} fill="none" stroke="var(--map-graticule)" strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
          <CountryPaths shapes={shapes} status={status} interactive={interactive} onClick={handleClick} onHover={handleHover} />
          {rings.map((r) => (
            <circle
              key={r.id}
              cx={r.x}
              cy={r.y}
              r={7}
              fill="none"
              strokeWidth={2.5}
              vectorEffect="non-scaling-stroke"
              className="pointer-events-none"
              stroke={
                r.cls === "is-correct" ? "var(--map-correct)" : r.cls === "is-wrong" ? "var(--map-wrong)" : r.cls === "is-selected" ? "var(--accent-3)" : "var(--map-highlight)"
              }
            />
          ))}
        </g>
      </svg>

      {!features && !error && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="flex items-center gap-2 rounded-full bg-surface/80 px-4 py-2 text-sm text-muted">
            <span className="h-2 w-2 animate-ping rounded-full bg-accent" /> Loading map…
          </div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-bad">{error}</div>
      )}

      {tooltip && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[130%] rounded-lg bg-fg px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-bg shadow-lg"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.name}
        </div>
      )}

      {zoomable && controls && features && (
        <div className="absolute right-2 bottom-2 flex flex-col gap-1.5 sm:right-3 sm:bottom-3">
          <MapButton label="Zoom in" onClick={() => zoomBy(1.8)}>
            <ZoomIn className="h-4 w-4" />
          </MapButton>
          <MapButton label="Zoom out" onClick={() => zoomBy(1 / 1.8)}>
            <ZoomOut className="h-4 w-4" />
          </MapButton>
          <MapButton label="Reset view" onClick={() => animateTo(zoomIdentity, 400)}>
            <Maximize className="h-4 w-4" />
          </MapButton>
        </div>
      )}
    </div>
  );
}

function MapButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-surface/90 text-fg shadow-md backdrop-blur transition hover:bg-surface-2 active:scale-95"
    >
      {children}
    </button>
  );
}

const CountryPaths = memo(function CountryPaths({
  shapes,
  status,
  interactive,
  onClick,
  onHover,
}: {
  shapes: Shape[];
  status: Map<string, string>;
  interactive: boolean;
  onClick: (id: string, name: string, x: number, y: number) => void;
  onHover: (name: string | null, x: number, y: number) => void;
}) {
  return (
    <g>
      {shapes.map((s, i) => (
        <path
          key={`${s.id}-${i}`}
          d={s.d}
          data-id={s.id}
          className={`geo-country ${status.get(s.id) ?? ""}`}
          onClick={interactive ? (e) => onClick(s.id, s.name, e.clientX, e.clientY) : undefined}
          onPointerMove={interactive ? (e) => onHover(s.name, e.clientX, e.clientY) : undefined}
          onPointerLeave={interactive ? () => onHover(null, 0, 0) : undefined}
        />
      ))}
    </g>
  );
});
