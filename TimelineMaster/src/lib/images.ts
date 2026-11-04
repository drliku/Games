import { useEffect, useState } from "react";
import { EVENTS, type HistoricalEvent } from "../data/events";

/**
 * Card backgrounds come from the lead image of each event's Wikipedia article.
 * All titles are resolved up-front in batches of 50 (one request per batch),
 * then individual images are preloaded on demand.
 *
 * With VITE_LOCAL_IMAGES=1 the game uses the copies in public/img/<id>.jpg instead
 * (made by scripts/download-images.mjs), so it works where Wikipedia can't be reached.
 */

const API = "https://en.wikipedia.org/w/api.php";
const THUMB_SIZE = 1280;
const LOCAL = import.meta.env.VITE_LOCAL_IMAGES === "1";

const localSrc = (event: HistoricalEvent) => `${import.meta.env.BASE_URL}img/${event.id}.jpg`;

let resolved: Promise<Map<string, string>> | null = null;
const loaded = new Map<string, Promise<boolean>>();

interface QueryResponse {
  query?: {
    normalized?: { from: string; to: string }[];
    redirects?: { from: string; to: string }[];
    pages?: Record<string, { title: string; thumbnail?: { source: string } }>;
  };
}

async function fetchBatch(titles: string[]): Promise<Map<string, string>> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    redirects: "1",
    prop: "pageimages",
    piprop: "thumbnail",
    pithumbsize: String(THUMB_SIZE),
    titles: titles.join("|"),
  });
  const out = new Map<string, string>();
  const res = await fetch(`${API}?${params}`);
  if (!res.ok) return out;
  const data = (await res.json()) as QueryResponse;
  const q = data.query;
  if (!q?.pages) return out;

  const byTitle = new Map<string, string>();
  for (const page of Object.values(q.pages)) {
    if (page.thumbnail?.source) byTitle.set(page.title, page.thumbnail.source);
  }
  const normalized = new Map(q.normalized?.map((n) => [n.from, n.to]));
  const redirects = new Map(q.redirects?.map((r) => [r.from, r.to]));

  for (const t of titles) {
    let key = normalized.get(t) ?? t;
    key = redirects.get(key) ?? key;
    const src = byTitle.get(key);
    if (src) out.set(t, src);
  }
  return out;
}

function resolveAll(): Promise<Map<string, string>> {
  if (!resolved) {
    const titles = [...new Set(EVENTS.map((e) => e.image))];
    const batches: string[][] = [];
    for (let i = 0; i < titles.length; i += 50) batches.push(titles.slice(i, i + 50));
    resolved = Promise.all(batches.map((b) => fetchBatch(b).catch(() => new Map<string, string>()))).then(
      (maps) => new Map(maps.flatMap((m) => [...m])),
    );
  }
  return resolved;
}

function preload(src: string): Promise<boolean> {
  let p = loaded.get(src);
  if (!p) {
    p = new Promise<boolean>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = src;
    });
    loaded.set(src, p);
  }
  return p;
}

async function urlFor(event: HistoricalEvent): Promise<string | undefined> {
  if (LOCAL) return localSrc(event);
  return (await resolveAll()).get(event.image);
}

/** Warm the cache for an upcoming card so its background is ready instantly. */
export function prefetchImage(event: HistoricalEvent): void {
  void urlFor(event).then((src) => {
    if (src) void preload(src);
  });
}

/** Returns the image URL once it has fully loaded, or null while loading / if unavailable. */
export function useEventImage(event: HistoricalEvent): string | null {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    setSrc(null);
    urlFor(event).then(async (url) => {
      if (!url) return;
      if ((await preload(url)) && alive) setSrc(url);
    });
    return () => {
      alive = false;
    };
  }, [event]);
  return src;
}
