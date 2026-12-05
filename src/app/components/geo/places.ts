// ─── Shop by Neighborhood — place data + lookups (prototype) ────────────────
// Neighborhood shapes: City of Austin Neighborhood Reporting Areas (simplified).
// Listyo Areas: DRAFT straight-line zones clipped to the 30-mile market circle.
// Everything runs client-side; no Supabase or Mapbox calls.
import areasJson from "./areas.json";
import neighborhoodsJson from "./neighborhoods.json";
import marketCircleJson from "./market-circle.json";

export type PlaceLevel = "area" | "neighborhood";
type Ring = [number, number][]; // [lng, lat]
type MultiPolygon = Ring[][];

export interface Place {
  id: string;            // "area:east-austin" | "nbhd:mueller"
  name: string;
  level: PlaceLevel;
  areaId: string | null; // parent Area for neighborhoods
  polygons: MultiPolygon;
  bbox: [number, number, number, number]; // [west, south, east, north]
}

function toMulti(geom: { type: string; coordinates: unknown }): MultiPolygon {
  return (geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates) as MultiPolygon;
}

function bboxOf(polys: MultiPolygon): [number, number, number, number] {
  let w = 180, s = 90, e = -180, n = -90;
  for (const poly of polys) for (const [x, y] of poly[0]) {
    if (x < w) w = x; if (x > e) e = x; if (y < s) s = y; if (y > n) n = y;
  }
  return [w, s, e, n];
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const AREAS: Place[] = (areasJson as any).features.map((f: any) => {
  const polygons = toMulti(f.geometry);
  return { id: `area:${f.properties.slug}`, name: f.properties.name, level: "area", areaId: null, polygons, bbox: bboxOf(polygons) };
});

const areaIdByName = new Map(AREAS.map(a => [a.name, a.id]));

export const NEIGHBORHOODS: Place[] = (neighborhoodsJson as any).features.map((f: any) => {
  const polygons = toMulti(f.geometry);
  return {
    id: `nbhd:${slugify(f.properties.name)}`,
    name: f.properties.name,
    level: "neighborhood",
    areaId: areaIdByName.get(f.properties.area) ?? null,
    polygons,
    bbox: bboxOf(polygons),
  };
}).sort((a: Place, b: Place) => a.name.localeCompare(b.name));

export const ALL_PLACES: Place[] = [...AREAS, ...NEIGHBORHOODS];
export const PLACE_BY_ID = new Map(ALL_PLACES.map(p => [p.id, p]));
export const MARKET_CIRCLE: Ring = (marketCircleJson as any).geometry.coordinates[0];

// ─── Geometry ────────────────────────────────────────────────────────────────
function inRing(lng: number, lat: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function placeContains(place: Place, lat: number, lng: number): boolean {
  const [w, s, e, n] = place.bbox;
  if (lng < w || lng > e || lat < s || lat > n) return false;
  return place.polygons.some(poly => inRing(lng, lat, poly[0]) && !poly.slice(1).some(h => inRing(lng, lat, h)));
}

export interface ResolvedPlace { neighborhood: Place | null; area: Place | null; }

const cache = new Map<string, ResolvedPlace>();
/** Neighborhood (if any) and Listyo Area for a point. Always uses the TRUE point, never the fuzzed one. */
export function resolvePlace(lat: number, lng: number): ResolvedPlace {
  const key = `${lat.toFixed(5)},${lng.toFixed(5)}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const neighborhood = NEIGHBORHOODS.find(p => placeContains(p, lat, lng)) ?? null;
  // Area membership follows the drawn Area outline, so pins always match the shape on the map.
  const area = AREAS.find(p => placeContains(p, lat, lng)) ?? (neighborhood?.areaId ? PLACE_BY_ID.get(neighborhood.areaId) ?? null : null);
  const result = { neighborhood, area };
  cache.set(key, result);
  return result;
}

/** Label for a listing tile: neighborhood if known, otherwise the Listyo Area. */
export function placeLabel(lat: number, lng: number): string | null {
  const { neighborhood, area } = resolvePlace(lat, lng);
  return neighborhood?.name ?? area?.name ?? null;
}

/** True when the point falls inside any of the selected places (union). */
export function matchesSelectedPlaces(lat: number, lng: number, selectedIds: string[]): boolean {
  if (selectedIds.length === 0) return true;
  const { neighborhood, area } = resolvePlace(lat, lng);
  return selectedIds.some(id => id === neighborhood?.id || id === area?.id);
}

export function combinedBounds(ids: string[]): [[number, number], [number, number]] | null {
  const places = ids.map(id => PLACE_BY_ID.get(id)).filter(Boolean) as Place[];
  if (!places.length) return null;
  let w = 180, s = 90, e = -180, n = -90;
  for (const p of places) { w = Math.min(w, p.bbox[0]); s = Math.min(s, p.bbox[1]); e = Math.max(e, p.bbox[2]); n = Math.max(n, p.bbox[3]); }
  return [[s, w], [n, e]]; // Leaflet [lat, lng] corners
}
