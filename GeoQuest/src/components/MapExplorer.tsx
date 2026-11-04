"use client";

import { Building2, Globe, MapPin, Play, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { COUNTRIES, COUNTRY_BY_ID } from "@/data/countries";
import { Flag } from "./Flag";
import { WorldMap } from "./WorldMap";

export function MapExplorer() {
  const [selected, setSelected] = useState<{ id: string; name: string } | null>(null);
  const [query, setQuery] = useState("");

  const country = selected ? COUNTRY_BY_ID.get(selected.id) : undefined;
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return COUNTRIES.filter((c) => !c.micro && c.name.toLowerCase().includes(q)).slice(0, 6);
  }, [query]);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 font-display text-3xl font-bold">
            <Globe className="h-7 w-7 text-accent" /> World map
          </h1>
          <p className="mt-1 text-muted">Hover or tap any country to explore. Drag to pan, scroll or pinch to zoom.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a country…"
            aria-label="Find a country"
            className="w-full rounded-xl border border-line bg-surface py-2.5 pr-3 pl-9 text-sm outline-none focus:border-accent"
          />
          {matches.length > 0 && (
            <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-line bg-surface shadow-xl">
              {matches.map((c) => (
                <li key={c.code}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected({ id: c.id, name: c.name });
                      setQuery("");
                    }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-surface-2"
                  >
                    <Flag code={c.code} className="h-4 w-6 rounded-sm" /> {c.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <WorldMap
          interactive
          showTooltip
          selected={selected?.id ?? null}
          focus={selected ? [selected.id] : null}
          onCountryClick={(id, name) => setSelected({ id, name })}
          className="aspect-[4/3] w-full sm:aspect-[2/1]"
        />

        <aside className="rounded-3xl border border-line bg-surface p-5">
          {selected ? (
            <div>
              {country && <Flag code={country.code} className="mb-4 aspect-[4/3] w-28 rounded-lg shadow-lg ring-1 ring-black/10" />}
              <h2 className="font-display text-2xl font-bold">{country?.name ?? selected.name}</h2>
              {country ? (
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-accent" />
                    <dt className="text-muted">Capital</dt>
                    <dd className="ml-auto font-semibold">{country.capital ?? "—"}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-accent-2" />
                    <dt className="text-muted">Continent</dt>
                    <dd className="ml-auto font-semibold">{country.continent}</dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-2 text-sm text-muted">A territory or region not included in the quizzes.</p>
              )}
              <button type="button" onClick={() => setSelected(null)} className="mt-5 text-sm font-medium text-muted hover:text-fg">
                Reset view
              </button>
            </div>
          ) : (
            <div className="text-sm text-muted">
              <p className="font-semibold text-fg">Pick a country</p>
              <p className="mt-1">Tap any country on the map, or search for one, to see its flag, capital and continent.</p>
            </div>
          )}
          <Link
            href="/quiz/countries"
            className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-accent-3 px-4 py-3 text-sm font-semibold text-white"
          >
            <Play className="h-4 w-4 fill-current" /> Play Guess the Country
          </Link>
        </aside>
      </div>
    </div>
  );
}
