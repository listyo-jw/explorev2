// ─── MapboxMapView — Explore v2 map (prototype) ──────────────────────────────
// Drop-in replacement for the Leaflet MapView, built on Mapbox GL JS.
// Mapbox GL is loaded from Mapbox's CDN at runtime (no package.json change).
// Token: VITE_MAPBOX_TOKEN in .env.local.
//
// Adds: every Austin neighborhood as a polygon, outlined on hover and when
// selected (from the picker or by clicking the map), selected Listyo Areas,
// and the 30-mile market radius.
import React, { useEffect, useRef } from "react";
import type { ListingPin } from "./MapView";
import { NEIGHBORHOODS, AREAS, MARKET_CIRCLE, combinedBounds, PLACE_BY_ID } from "./geo/places";

const GL_VERSION = "v3.9.4";
const AUSTIN: [number, number] = [-97.7431, 30.2672]; // [lng, lat] — production market center
const DEFAULT_ZOOM = 12; // same starting zoom as the original Explore map
const PRIVACY_RADIUS_M = 805;
const TOKEN = (import.meta as any).env?.VITE_MAPBOX_TOKEN as string | undefined;

// ─── Load Mapbox GL from CDN once ────────────────────────────────────────────
let glPromise: Promise<any> | null = null;
function loadMapboxGL(): Promise<any> {
  if ((window as any).mapboxgl) return Promise.resolve((window as any).mapboxgl);
  if (glPromise) return glPromise;
  glPromise = new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = `https://api.mapbox.com/mapbox-gl-js/${GL_VERSION}/mapbox-gl.css`;
    document.head.appendChild(css);
    const s = document.createElement("script");
    s.src = `https://api.mapbox.com/mapbox-gl-js/${GL_VERSION}/mapbox-gl.js`;
    s.async = true;
    s.onload = () => resolve((window as any).mapboxgl);
    s.onerror = () => reject(new Error("Could not load Mapbox GL JS"));
    document.head.appendChild(s);
  });
  return glPromise;
}

// ─── GeoJSON builders (numeric feature ids for feature-state) ────────────────
const NBHD_FC = {
  type: "FeatureCollection",
  features: NEIGHBORHOODS.map((p, i) => ({
    type: "Feature", id: i + 1,
    properties: { placeId: p.id, name: p.name },
    geometry: { type: "MultiPolygon", coordinates: p.polygons },
  })),
};
const NBHD_INDEX = new Map(NEIGHBORHOODS.map((p, i) => [p.id, i + 1]));
const AREA_FC = {
  type: "FeatureCollection",
  features: AREAS.map(p => ({
    type: "Feature",
    properties: { placeId: p.id, name: p.name },
    geometry: { type: "MultiPolygon", coordinates: p.polygons },
  })),
};
const CIRCLE_FC = { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: MARKET_CIRCLE } };

function circlePolygon(lng: number, lat: number, radiusM: number, steps = 48) {
  const coords: [number, number][] = [];
  const dLat = radiusM / 111320, dLng = radiusM / (111320 * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * 2 * Math.PI;
    coords.push([lng + dLng * Math.sin(a), lat + dLat * Math.cos(a)]);
  }
  return coords;
}

// Same balloon pin as the Leaflet map, as an HTML marker element.
function pinHTML(isSelected: boolean, isHovered: boolean, isCarouselActive: boolean, inRadius = true) {
  const RED = "#ef4444", GREY = "#9ca3af";
  const isWhite = isCarouselActive || isSelected;
  const accent = inRadius ? RED : GREY;
  const fill = isWhite ? "#ffffff" : accent;
  const halo = isWhite ? accent : "#ffffff";
  const innerW = isWhite ? "2.5" : "1.75";
  const scale = isCarouselActive ? 1.28 : isSelected ? 1.32 : isHovered ? 1.18 : 1;
  const shadow = isSelected || isHovered || isCarouselActive
    ? "drop-shadow(0 5px 16px rgba(239,68,68,0.6)) drop-shadow(0 2px 6px rgba(0,0,0,0.35))"
    : "drop-shadow(0 3px 9px rgba(0,0,0,0.32)) drop-shadow(0 1px 3px rgba(0,0,0,0.18))";
  const d = "M13,2 A11,11 0 0,0 2,13 C2,20 7,26 10,27 L13,33 L16,27 C19,26 24,20 24,13 A11,11 0 0,0 13,2 Z";
  return `<div style="transform:scale(${scale});transform-origin:center bottom;transition:transform .18s cubic-bezier(.34,1.56,.64,1);cursor:pointer">
    <svg width="26" height="34" viewBox="0 0 26 34" style="filter:${shadow};overflow:visible">
      <path d="${d}" fill="none" stroke="${halo}" stroke-width="4" stroke-linejoin="round"/>
      <path d="${d}" fill="${fill}" stroke="${halo}" stroke-width="${innerW}" stroke-linejoin="round" opacity="${inRadius ? 1 : 0.55}"/>
    </svg></div>`;
}

export interface MapboxMapViewProps {
  darkMode: boolean;
  listingPins?: ListingPin[];
  selectedPinId?: string | null;
  hoveredPinId?: string | null;
  carouselActiveId?: string | null;
  onPinSelect?: (id: string | null) => void;
  hideZoomControls?: boolean;
  zoomRef?: React.MutableRefObject<{ zoomIn: () => void; zoomOut: () => void; resetView: () => void } | null>;
  panOffset?: number;
  panVerticalOffset?: number;
  onMapBoundsChange?: (bounds: { north: number; south: number; east: number; west: number }) => void;
  searchAsMapMoves?: boolean;
  routeLine?: { from: [number, number]; to: [number, number] } | null;
  selectedPlaceIds?: string[];
  showAreaOutlines?: boolean;
  onPlaceClick?: (placeId: string) => void;
}

export function MapboxMapView(props: MapboxMapViewProps) {
  const {
    darkMode, listingPins = [], selectedPinId, hoveredPinId, carouselActiveId, onPinSelect,
    zoomRef, panOffset = 0, panVerticalOffset = 0, onMapBoundsChange, searchAsMapMoves,
    routeLine, selectedPlaceIds = [], onPlaceClick,
  } = props;

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<Map<string, { marker: any; el: HTMLDivElement }>>(new Map());
  const readyRef = useRef(false);
  const hoverIdRef = useRef<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [ready, setReady] = React.useState(false);

  // Latest callbacks/props for event handlers registered once.
  const live = useRef(props);
  live.current = props;

  // ── Create the map once ────────────────────────────────────────────────────
  useEffect(() => {
    if (!TOKEN) { setError("Add VITE_MAPBOX_TOKEN to .env.local and restart npm run dev."); return; }
    let cancelled = false;
    loadMapboxGL().then(mapboxgl => {
      if (cancelled || !containerRef.current) return;
      mapboxgl.accessToken = TOKEN;
      const map = new mapboxgl.Map({
        container: containerRef.current,
        style: darkMode ? "mapbox://styles/mapbox/dark-v11" : "mapbox://styles/mapbox/streets-v12",
        center: AUSTIN,
        zoom: DEFAULT_ZOOM,
        attributionControl: true,
      });
      mapRef.current = map;
      const popup = new mapboxgl.Popup({ closeButton: false, closeOnClick: false, offset: 8, className: "nbhd-popup" });

      const addLayers = () => {
        if (!map.getSource("market-circle")) {
          map.addSource("market-circle", { type: "geojson", data: CIRCLE_FC });
          map.addLayer({ id: "market-circle-line", type: "line", source: "market-circle",
            paint: { "line-color": darkMode ? "#a1a1aa" : "#52525b", "line-width": 1.5, "line-dasharray": [3, 3], "line-opacity": 0.8 } });
        }
        if (!map.getSource("areas")) {
          map.addSource("areas", { type: "geojson", data: AREA_FC });
          map.addLayer({ id: "areas-fill", type: "fill", source: "areas", filter: ["in", ["get", "placeId"], ["literal", []]],
            paint: { "fill-color": "#18181b", "fill-opacity": 0.06 } });
          map.addLayer({ id: "areas-line", type: "line", source: "areas", filter: ["in", ["get", "placeId"], ["literal", []]],
            paint: { "line-color": darkMode ? "#fafafa" : "#18181b", "line-width": 2.5 } });
        }
        if (!map.getSource("neighborhoods")) {
          map.addSource("neighborhoods", { type: "geojson", data: NBHD_FC });
          map.addLayer({ id: "nbhd-fill", type: "fill", source: "neighborhoods",
            paint: {
              "fill-color": darkMode ? "#fafafa" : "#18181b",
              "fill-opacity": ["case",
                ["boolean", ["feature-state", "selected"], false], 0.12,
                ["boolean", ["feature-state", "hover"], false], 0.08,
                0.0],
            } });
          map.addLayer({ id: "nbhd-line", type: "line", source: "neighborhoods",
            paint: {
              "line-color": darkMode ? "#fafafa" : "#18181b",
              "line-width": ["case",
                ["boolean", ["feature-state", "selected"], false], 2.75,
                ["boolean", ["feature-state", "hover"], false], 2,
                0.6],
              "line-opacity": ["case",
                ["boolean", ["feature-state", "selected"], false], 1,
                ["boolean", ["feature-state", "hover"], false], 0.9,
                0.35],
            } });
        }
        if (!map.getSource("privacy")) {
          map.addSource("privacy", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
          map.addLayer({ id: "privacy-fill", type: "fill", source: "privacy",
            paint: { "fill-color": "#3b82f6", "fill-opacity": ["case", ["get", "active"], 0.22, 0.13] } });
          map.addLayer({ id: "privacy-line", type: "line", source: "privacy",
            paint: { "line-color": "#3b82f6", "line-width": ["case", ["get", "active"], 3, 2], "line-opacity": 0.75 } });
        }
        if (!map.getSource("route")) {
          map.addSource("route", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
          map.addLayer({ id: "route-line", type: "line", source: "route",
            paint: { "line-color": "#2563eb", "line-width": 4, "line-opacity": 0.85, "line-dasharray": [2, 1.2] } });
        }
      };

      map.on("load", () => {
        addLayers();
        readyRef.current = true;
        setReady(true);
      });

      // Hover outline + name tooltip
      map.on("mousemove", "nbhd-fill", (e: any) => {
        const f = e.features?.[0];
        if (!f) return;
        map.getCanvas().style.cursor = "pointer";
        if (hoverIdRef.current !== null && hoverIdRef.current !== f.id) {
          map.setFeatureState({ source: "neighborhoods", id: hoverIdRef.current }, { hover: false });
        }
        hoverIdRef.current = f.id;
        map.setFeatureState({ source: "neighborhoods", id: f.id }, { hover: true });
        popup.setLngLat(e.lngLat).setHTML(`<div style="font:600 12px var(--font-family-base, system-ui)">${f.properties.name}</div>`).addTo(map);
      });
      map.on("mouseleave", "nbhd-fill", () => {
        map.getCanvas().style.cursor = "";
        if (hoverIdRef.current !== null) map.setFeatureState({ source: "neighborhoods", id: hoverIdRef.current }, { hover: false });
        hoverIdRef.current = null;
        popup.remove();
      });
      // Click a neighborhood to select / deselect it
      map.on("click", "nbhd-fill", (e: any) => {
        const id = e.features?.[0]?.properties?.placeId;
        if (id) live.current.onPlaceClick?.(id);
      });
      // Bounds for "search as map moves"
      map.on("moveend", () => {
        const p = live.current;
        if (!p.searchAsMapMoves || !p.onMapBoundsChange) return;
        const b = map.getBounds();
        p.onMapBoundsChange({ north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest() });
      });
    }).catch(e => setError(String(e?.message ?? e)));

    return () => {
      cancelled = true;
      markersRef.current.forEach(({ marker }) => marker.remove());
      markersRef.current.clear();
      mapRef.current?.remove();
      mapRef.current = null;
      readyRef.current = false;
      setReady(false);
    };
  }, [darkMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Zoom controls used by the panel ────────────────────────────────────────
  useEffect(() => {
    if (!zoomRef) return;
    zoomRef.current = {
      zoomIn: () => mapRef.current?.zoomIn(),
      zoomOut: () => mapRef.current?.zoomOut(),
      resetView: () => mapRef.current?.flyTo({ center: AUSTIN, zoom: DEFAULT_ZOOM }),
    };
  });

  // ── Fixed markers carried over from the original map ──────────────────────
  // APD HQ "safe exchange" pin and the demo current-location dot.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const pin = "M26 60 C16 50 4 42 4 26 A22 22 0 1 1 48 26 C48 42 36 50 26 60Z";
    const shield = "M26 12 L37 17 L37 26 C37 33 32 37.5 26 39.5 C20 37.5 15 33 15 26 L15 17Z";
    const star = "M26 19.5 L27.7 23.8 L32.3 24 L28.7 26.9 L29.9 31.3 L26 28.8 L22.1 31.3 L23.3 26.9 L19.7 24 L24.3 23.8Z";
    const police = document.createElement("div");
    police.title = "Austin Police Dept — HQ";
    police.innerHTML = `<svg width="52" height="64" viewBox="0 0 52 64" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 6px 16px rgba(29,78,216,0.55)) drop-shadow(0 2px 5px rgba(0,0,0,0.35));"><path d="${pin}" fill="#3b82f6" opacity="0.25" transform="scale(1.08) translate(-2,-2)"/><path d="${pin}" fill="#1d4ed8"/><ellipse cx="20" cy="20" rx="8" ry="6" fill="white" opacity="0.18"/><path d="${shield}" fill="white"/><path d="${star}" fill="#1d4ed8"/></svg>`;
    const me = document.createElement("div");
    me.innerHTML = `<div style="width:20px;height:20px;border-radius:50%;background:#3b82f6;border:3px solid white;box-shadow:0 0 0 1px rgba(59,130,246,0.3),0 2px 8px rgba(0,0,0,0.25)"></div>`;
    const mapboxgl = (window as any).mapboxgl;
    const m1 = new mapboxgl.Marker({ element: police, anchor: "bottom" }).setLngLat([-97.7311, 30.2692]).addTo(map);
    const m2 = new mapboxgl.Marker({ element: me, anchor: "center" }).setLngLat([-97.7381, 30.2672]).addTo(map);
    return () => { m1.remove(); m2.remove(); };
  }, [ready]);

  // ── Pins (HTML markers) + privacy circles ─────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const mapboxgl = (window as any).mapboxgl;
    const activeId = carouselActiveId ?? selectedPinId;
    const activePin = listingPins.find(p => p.id === activeId);
    const wanted = new Set(listingPins.filter(p => !p.hideAddress).map(p => p.id));

    markersRef.current.forEach((m, id) => { if (!wanted.has(id)) { m.marker.remove(); markersRef.current.delete(id); } });
    for (const pin of listingPins) {
      if (pin.hideAddress) continue;
      let m = markersRef.current.get(pin.id);
      if (!m) {
        const el = document.createElement("div");
        el.addEventListener("click", ev => {
          ev.stopPropagation();
          const p = live.current;
          p.onPinSelect?.((p.selectedPinId === pin.id && !p.carouselActiveId) ? null : pin.id);
        });
        const marker = new mapboxgl.Marker({ element: el, anchor: "bottom" }).setLngLat([pin.lng, pin.lat]).addTo(map);
        m = { marker, el };
        markersRef.current.set(pin.id, m);
      }
      m.el.innerHTML = pinHTML(selectedPinId === pin.id && !carouselActiveId, hoveredPinId === pin.id, carouselActiveId === pin.id, pin.inRadius !== false);
      m.el.style.zIndex = (selectedPinId === pin.id || hoveredPinId === pin.id || carouselActiveId === pin.id) ? "5" : "1";
    }

    const circles = listingPins
      .filter(p => p.hideAddress)
      .filter(p => !activePin?.hideAddress || p.id === activeId)
      .map(p => ({
        type: "Feature",
        properties: { id: p.id, active: p.id === activeId },
        geometry: { type: "Polygon", coordinates: [circlePolygon(p.lng, p.lat, PRIVACY_RADIUS_M)] },
      }));
    map.getSource("privacy")?.setData({ type: "FeatureCollection", features: circles });
  }, [ready, listingPins, selectedPinId, hoveredPinId, carouselActiveId]);

  // Clicking a privacy circle selects that listing
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const onClick = (e: any) => {
      const id = e.features?.[0]?.properties?.id;
      if (id) live.current.onPinSelect?.(live.current.carouselActiveId === id ? null : id);
    };
    map.on("click", "privacy-fill", onClick);
    return () => { map.off("click", "privacy-fill", onClick); };
  }, [ready]);

  // ── Fly to the selected listing ────────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !selectedPinId) return;
    const pin = listingPins.find(p => p.id === selectedPinId);
    if (!pin) return;
    map.flyTo({ center: [pin.lng, pin.lat], zoom: 15, duration: 850, offset: [panOffset / 2, -panVerticalOffset] });
  }, [ready, selectedPinId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Selected neighborhoods / Areas: outline + fit ─────────────────────────
  const selectedKey = selectedPlaceIds.join("|");
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    NBHD_INDEX.forEach(fid => map.setFeatureState({ source: "neighborhoods", id: fid }, { selected: false }));
    for (const id of selectedPlaceIds) {
      const fid = NBHD_INDEX.get(id);
      if (fid) map.setFeatureState({ source: "neighborhoods", id: fid }, { selected: true });
    }
    const areaIds = selectedPlaceIds.filter(id => PLACE_BY_ID.get(id)?.level === "area");
    const filter = ["in", ["get", "placeId"], ["literal", areaIds]];
    map.setFilter("areas-fill", filter);
    map.setFilter("areas-line", filter);
    const b = combinedBounds(selectedPlaceIds); // [[south, west], [north, east]]
    if (b) map.fitBounds([[b[0][1], b[0][0]], [b[1][1], b[1][0]]], { padding: { top: 60, bottom: 60, left: 60 + panOffset, right: 60 }, duration: 800, maxZoom: 15 });
  }, [ready, selectedKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Route line ("Get directions") ─────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const features = routeLine
      ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [[routeLine.from[1], routeLine.from[0]], [routeLine.to[1], routeLine.to[0]]] } }]
      : [];
    map.getSource("route")?.setData({ type: "FeatureCollection", features });
    if (routeLine) {
      map.fitBounds([[Math.min(routeLine.from[1], routeLine.to[1]), Math.min(routeLine.from[0], routeLine.to[0])],
                     [Math.max(routeLine.from[1], routeLine.to[1]), Math.max(routeLine.from[0], routeLine.to[0])]],
                    { padding: 80, duration: 1000 });
    }
  }, [ready, routeLine]);

  // Resize when the panel layout changes size
  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(() => mapRef.current?.resize());
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />
      <style>{`.nbhd-popup .mapboxgl-popup-content{padding:6px 10px;border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.18)}`}</style>
      {selectedPlaceIds.length > 0 && (
        <div className="absolute bottom-8 left-3 z-[5] rounded-full px-3 py-1 shadow"
          style={{ fontSize: 11, backgroundColor: "var(--card)", color: "var(--muted-foreground)", border: "1px solid var(--border)" }}>
          Boundaries are approximate
        </div>
      )}
      <div className="absolute top-3 left-3 z-[5] rounded-full px-3 py-1 shadow"
        style={{ fontSize: 11, backgroundColor: "var(--card)", color: "var(--foreground)", border: "1px solid var(--border)", fontWeight: 600 }}>
        Explore v2 · Mapbox · 30-mile radius
      </div>
      {error && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center" style={{ background: "var(--background)", color: "var(--foreground)", zIndex: 6 }}>
          <div><div style={{ fontWeight: 600, marginBottom: 6 }}>Map couldn't load</div><div style={{ fontSize: 13 }}>{error}</div></div>
        </div>
      )}
    </div>
  );
}
