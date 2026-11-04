/**
 * Fetches the lead photo of an English Wikipedia article using the free,
 * key-less MediaWiki API (CORS enabled via origin=*). Only freely licensed
 * images are returned. Results are cached in memory and localStorage.
 */
const memory = new Map<string, Promise<string | null>>();
const STORAGE_KEY = "geoquest:wiki-images:v1";
const TTL = 1000 * 60 * 60 * 24 * 7; // one week

type Stored = Record<string, { url: string | null; t: number }>;

function readStore(): Stored {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Stored;
  } catch {
    return {};
  }
}

function writeStore(key: string, url: string | null) {
  try {
    const store = readStore();
    store[key] = { url, t: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* storage unavailable — ignore */
  }
}

export function wikiImage(title: string, width = 960): Promise<string | null> {
  const key = `${title}@${width}`;
  const existing = memory.get(key);
  if (existing) return existing;

  const stored = readStore()[key];
  if (stored && Date.now() - stored.t < TTL && stored.url) {
    const p = Promise.resolve(stored.url);
    memory.set(key, p);
    return p;
  }

  const url =
    "https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*" +
    `&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=${width}&titles=${encodeURIComponent(title.replace(/_/g, " "))}`;

  const p = fetch(url)
    .then((r) => (r.ok ? r.json() : null))
    .then((data: { query?: { pages?: { thumbnail?: { source: string } }[] } } | null) => {
      const src = data?.query?.pages?.[0]?.thumbnail?.source ?? null;
      writeStore(key, src);
      return src;
    })
    .catch(() => null);
  memory.set(key, p);
  return p;
}
