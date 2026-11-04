import type { Feature, Geometry } from "geojson";

/**
 * Loads real country boundaries (Natural Earth via the `world-atlas`
 * TopoJSON files copied to /public/data on install) and converts them to
 * GeoJSON features. A tiny TopoJSON decoder is included so no extra
 * dependency is needed.
 */

export type MapResolution = "50m" | "110m";

export interface CountryFeature {
  /** ISO 3166-1 numeric id (e.g. "250" for France); may be "" for disputed areas. */
  id: string;
  name: string;
  feature: Feature<Geometry, { name: string }>;
}

interface TopoGeometry {
  type: "Polygon" | "MultiPolygon" | null;
  id?: string | number;
  arcs?: number[][] | number[][][];
  properties?: { name?: string };
}

interface Topology {
  type: "Topology";
  transform?: { scale: [number, number]; translate: [number, number] };
  arcs: [number, number][][];
  objects: Record<string, { type: "GeometryCollection"; geometries: TopoGeometry[] }>;
}

function decodeArcs(topology: Topology): [number, number][][] {
  const t = topology.transform;
  return topology.arcs.map((arc) => {
    if (!t) return arc.map((p) => [p[0], p[1]] as [number, number]);
    let x = 0;
    let y = 0;
    return arc.map((p) => {
      x += p[0];
      y += p[1];
      return [x * t.scale[0] + t.translate[0], y * t.scale[1] + t.translate[1]] as [number, number];
    });
  });
}

function ringFromArcs(arcIndexes: number[], arcs: [number, number][][]): [number, number][] {
  const ring: [number, number][] = [];
  arcIndexes.forEach((index, i) => {
    const arc = index < 0 ? arcs[~index].slice().reverse() : arcs[index];
    // Consecutive arcs share an endpoint — skip the duplicate.
    ring.push(...(i === 0 ? arc : arc.slice(1)));
  });
  return ring;
}

export function topologyToFeatures(topology: Topology, objectName = "countries"): CountryFeature[] {
  const arcs = decodeArcs(topology);
  const object = topology.objects[objectName];
  const out: CountryFeature[] = [];
  for (const g of object.geometries) {
    if (!g.type || !g.arcs) continue;
    let geometry: Geometry;
    if (g.type === "Polygon") {
      geometry = { type: "Polygon", coordinates: (g.arcs as number[][]).map((r) => ringFromArcs(r, arcs)) };
    } else {
      geometry = {
        type: "MultiPolygon",
        coordinates: (g.arcs as number[][][]).map((poly) => poly.map((r) => ringFromArcs(r, arcs))),
      };
    }
    const name = g.properties?.name ?? "";
    const id = g.id === undefined || g.id === null ? "" : String(g.id).padStart(3, "0");
    out.push({ id, name, feature: { type: "Feature", id, properties: { name }, geometry } });
  }
  return out;
}

interface GeoJsonCollection {
  type: "FeatureCollection";
  features: { id?: string | number; properties?: { name?: string }; geometry: Geometry | null }[];
}

function collectionToFeatures(fc: GeoJsonCollection): CountryFeature[] {
  return fc.features
    .filter((f) => f.geometry)
    .map((f) => {
      const id = f.id === undefined || f.id === null ? "" : String(f.id).padStart(3, "0");
      const name = f.properties?.name ?? "";
      return { id, name, feature: { type: "Feature", id, properties: { name }, geometry: f.geometry as Geometry } };
    });
}

/** Where the map files are served from (overridable for static hosting). */
function mapBase(): string {
  const g = globalThis as { __GEOQUEST_MAP_BASE__?: string };
  return g.__GEOQUEST_MAP_BASE__ ?? "/data";
}

const cache = new Map<MapResolution, Promise<CountryFeature[]>>();

export function loadWorld(resolution: MapResolution = "50m"): Promise<CountryFeature[]> {
  let p = cache.get(resolution);
  if (!p) {
    p = fetch(`${mapBase()}/countries-${resolution}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`Map data not found (HTTP ${r.status}). Run "npm install" to copy it.`);
        return r.json() as Promise<Topology | GeoJsonCollection>;
      })
      .then((data) => (data.type === "FeatureCollection" ? collectionToFeatures(data) : topologyToFeatures(data)));
    p.catch(() => cache.delete(resolution));
    cache.set(resolution, p);
  }
  return p;
}

/** Ids of every country present in the map data. */
export async function loadWorldIds(resolution: MapResolution = "50m"): Promise<Set<string>> {
  const features = await loadWorld(resolution);
  return new Set(features.map((f) => f.id).filter(Boolean));
}
