import React, { useRef, useEffect, useCallback, useMemo, memo } from "react";
import { MapContainer, TileLayer, Marker, Circle, Polyline, Polygon, Tooltip, useMap } from "react-leaflet";
import { AREAS, PLACE_BY_ID, MARKET_CIRCLE, combinedBounds, type Place } from "./geo/places";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Plus, Minus, Navigation2 } from "lucide-react";

// ─── Config ───────────────────────────────────────────────────────────────────
const AUSTIN: [number, number] = [30.2672, -97.7431];
const DEFAULT_ZOOM = 12;

// ─── Safe invalidateSize ───────────────────────────────────────────────────────
// Leaflet's invalidateSize internally calls _getMapPanePos → getPosition which
// reads _mapPane._leaflet_pos. If that property hasn't been written yet (map
// not fully initialised, or hidden during mount) the call throws. This helper
// guards every call site uniformly.
function safeInvalidateSize(map: L.Map | null | undefined) {
  if (!map) return;
  try {
    if (!(map as any)._loaded) return;
    const pane = map.getPane("mapPane");
    if (!pane || (pane as any)._leaflet_pos === undefined) return;
    map.invalidateSize({ animate: false });
  } catch (_) { /* ignore — map not ready */ }
}

// ─── Current Location (6th Street & I-35 intersection) ────────────────────────
const CURRENT_LOCATION = {
  lat: 30.2672,
  lng: -97.7381,
};

// ─── Police Department location ───────────────────────────────────────────────
const POLICE_STATION = {
  lat:  30.2692,
  lng:  -97.7311,
  name: "Austin Police Dept — HQ",
};

// ─── Waze-style police pin icon ───────────────────────────────────────────────
function createPoliceIcon() {
  const pinPath  = "M26 60 C16 50 4 42 4 26 A22 22 0 1 1 48 26 C48 42 36 50 26 60Z";
  const shield   = "M26 12 L37 17 L37 26 C37 33 32 37.5 26 39.5 C20 37.5 15 33 15 26 L15 17Z";
  const star     = "M26 19.5 L27.7 23.8 L32.3 24 L28.7 26.9 L29.9 31.3 L26 28.8 L22.1 31.3 L23.3 26.9 L19.7 24 L24.3 23.8Z";

  return L.divIcon({
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;">
        <svg width="52" height="64" viewBox="0 0 52 64"
          xmlns="http://www.w3.org/2000/svg"
          style="filter:
            drop-shadow(0 6px 16px rgba(29,78,216,0.55))
            drop-shadow(0 2px 5px rgba(0,0,0,0.35));">
          <!-- Outer glow ring -->
          <path d="${pinPath}" fill="#3b82f6" opacity="0.25" transform="scale(1.08) translate(-2,-2)"/>
          <!-- Pin body -->
          <path d="${pinPath}" fill="#1d4ed8"/>
          <!-- Subtle top-left highlight -->
          <ellipse cx="20" cy="20" rx="8" ry="6" fill="white" opacity="0.18"/>
          <!-- White shield -->
          <path d="${shield}" fill="white"/>
          <!-- Star badge in APD blue -->
          <path d="${star}" fill="#1d4ed8"/>
        </svg>
      </div>
    `,
    className: "",
    iconSize:    [52, 64],
    iconAnchor:  [26, 64],
    popupAnchor: [0, -64],
  });
}

const policeIcon = createPoliceIcon();

// ─── Current location marker icon ─────────────────────────────────────────────
function createCurrentLocationIcon() {
  return L.divIcon({
    html: `
      <div style="display:flex;align-items:center;justify-content:center;">
        <div style="width:20px;height:20px;border-radius:50%;background:#3b82f6;border:3px solid white;box-shadow:0 0 0 1px rgba(59,130,246,0.3), 0 2px 8px rgba(0,0,0,0.25);"></div>
      </div>
    `,
    className: "",
    iconSize:    [20, 20],
    iconAnchor:  [10, 10],
    popupAnchor: [0, -10],
  });
}

const currentLocationIcon = createCurrentLocationIcon();

// ─── Listing pin type ─────────────────────────────────────────────────────────
export interface ListingPin {
  id: string;
  lat: number;
  lng: number;
  price: number;
  /**
   * When false the pin is outside the current search radius and renders
   * dimmed/muted so the user can still see it but understands it's out of range.
   * Omit (or set true) for in-radius / normal pins.
   */
  inRadius?: boolean;
  /**
   * Seller has opted out of showing a precise address. The map renders a
   * solid light-blue privacy circle (~½ mile radius) instead of a sharp pin.
   * No pin is shown for hideAddress listings — only the privacy circle.
   */
  hideAddress?: boolean;
}


// ─── Legacy node data (kept for backward compat) ──────────────────────────────
interface NodeData {
  id: number;
  name: string;
  status: "online" | "offline" | "syncing";
  location: string;
  lat: number;
  lng: number;
  pts: number;
}

const mapNodes: NodeData[] = [
  { id: 1, name: "Node Alpha",   status: "online",  location: "Downtown Austin", lat: 30.2672, lng: -97.7431, pts: 12.4 },
  { id: 2, name: "Node Beta",    status: "offline", location: "South Congress",  lat: 30.2520, lng: -97.7510, pts: 0    },
  { id: 3, name: "Node Gamma",   status: "online",  location: "East Austin",     lat: 30.2690, lng: -97.7160, pts: 9.8  },
  { id: 4, name: "Node Delta",   status: "syncing", location: "The Domain",      lat: 30.4020, lng: -97.7250, pts: 3.1  },
  { id: 5, name: "Node Epsilon", status: "online",  location: "Zilker Park",     lat: 30.2670, lng: -97.7730, pts: 7.2  },
];

const statusStyle = {
  online:  { dot: "#10b981" },
  offline: { dot: "#9ca3af" },
  syncing: { dot: "#f59e0b" },
};

// ─── Node marker icon ─────────────────────────────────────────────────────────
function createNodeIcon(status: NodeData["status"], isSelected: boolean) {
  const color = statusStyle[status].dot;
  const size  = isSelected ? 42 : 32;
  const cpu   = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/></svg>`;
  return L.divIcon({
    html: `<div style="display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 3px 8px rgba(0,0,0,0.25));"><div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:3px solid white;display:flex;align-items:center;justify-content:center;">${cpu}</div><div style="width:2px;height:8px;background:${color};"></div><div style="width:5px;height:5px;border-radius:50%;background:${color};"></div></div>`,
    className: "",
    iconSize:    [size, size + 14],
    iconAnchor:  [size / 2, size + 14],
    popupAnchor: [0, -(size + 14)],
  });
}

// ─── Balloon-style listing pin ────────────────────────────────────────────────
// Shape: large circular body dominating the top, smooth bezier taper to a
// short, sharp point at the bottom — more circular, stubby tail.
// Size reduced ~20% from original (32×44 → 26×34).
//
// Default   → red fill  (#ef4444) + white stroke
// Hovered   → same + 1.18× scale
// Selected  → same + 1.32× scale + stronger shadow
function createListingIcon(isSelected: boolean, isHovered: boolean, _id: string = "", inRadius = true, isCarouselActive = false) {
  const RED  = "#ef4444";
  const GREY = "#9ca3af";

  // Selected or carousel-active → white fill with coloured border so the pin pops on the map
  const isWhite     = isCarouselActive || isSelected;
  const accentColor = inRadius ? RED : GREY;
  const fill        = isWhite ? "#ffffff" : accentColor;
  const haloStroke  = isWhite ? accentColor : "#ffffff";
  const innerStroke = isWhite ? accentColor : "#ffffff";
  const innerWidth  = isWhite ? "2.5" : "1.75";

  const scale  = isCarouselActive ? "scale(1.28)"
               : isSelected       ? "scale(1.32)"
               : isHovered        ? "scale(1.18)"
               : "scale(1)";
  const shadow = (isSelected || isHovered || isCarouselActive)
    ? `drop-shadow(0 5px 16px rgba(${inRadius ? "239,68,68" : "100,100,100"},0.6)) drop-shadow(0 2px 6px rgba(0,0,0,0.35))`
    : "drop-shadow(0 3px 9px rgba(0,0,0,0.32)) drop-shadow(0 1px 3px rgba(0,0,0,0.18))";

  // ── SVG dimensions ─────────────────────────────────────────────────────────
  // viewBox 0 0 26 34:
  //   • Large circle centred at (13, 12) with radius 11 — very circular feel
  //   • Short cubic bezier stub tapering to a sharp tip at (13, 33)
  //   • 2 px padding so the stroke isn't clipped
  const W = 26, H = 34;
  const VW = 26, VH = 34;

  // Circle r=11, cx=13, cy=12. Bottom of circle at y=23.
  // Near-tip waypoints at (10,27) and (16,27) — only 4px below circle bottom.
  // Tip at (13, 33) — short, pointy stub.
  const pin =
    "M13,2 " +
    "A11,11 0 0,0 2,13 " +
    "C2,20 7,26 10,27 " +
    "L13,33 " +
    "L16,27 " +
    "C19,26 24,20 24,13 " +
    "A11,11 0 0,0 13,2 Z";

  return L.divIcon({
    html: `
      <div style="
        display:flex;
        flex-direction:column;
        align-items:center;
        transform:${scale};
        transform-origin:center bottom;
        transition:transform 0.18s cubic-bezier(0.34,1.56,0.64,1),filter 0.18s ease;
        cursor:pointer;
      ">
        <svg
          width="${W}" height="${H}"
          viewBox="0 0 ${VW} ${VH}"
          xmlns="http://www.w3.org/2000/svg"
          style="filter:${shadow};overflow:visible;"
        >
          <!-- White halo stroke drawn first (underneath the fill) -->
          <path
            d="${pin}"
            fill="none"
            stroke="${haloStroke}"
            stroke-width="4"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
          <!-- Pin fill + thin inner white outline -->
          <path
            d="${pin}"
            fill="${fill}"
            stroke="${innerStroke}"
            stroke-width="${innerWidth}"
            stroke-linejoin="round"
            stroke-linecap="round"
            opacity="${inRadius ? 1 : 0.55}"
          />
        </svg>
      </div>
    `,
    className: "",
    iconSize:    [W, H],
    iconAnchor:  [W / 2, H],
    popupAnchor: [0, -H],
  });
}

// ─── Memoised listing marker ───────────────────────────────────────────────────
// inRadius=true (default) → vivid red pin, full opacity.
// inRadius=false → muted grey pin, reduced opacity — visually "out of range".
const MemoMarker = memo(function MemoMarker({
  pin,
  isSelected,
  isHovered,
  isCarouselActive,
  onPinSelect,
}: {
  pin: ListingPin;
  isSelected: boolean;
  isHovered: boolean;
  isCarouselActive: boolean;
  onPinSelect?: (id: string | null) => void;
}) {
  const inRadius = pin.inRadius !== false; // treat undefined as true
  const icon = useMemo(
    () => createListingIcon(isSelected, isHovered, pin.id, inRadius, isCarouselActive),
    [isSelected, isHovered, pin.id, inRadius, isCarouselActive],
  );

  return (
    <Marker
      position={[pin.lat, pin.lng]}
      icon={icon}
      eventHandlers={{ click: () => onPinSelect?.(isSelected ? null : pin.id) }}
    />
  );
});

// ─── Internal map controller ──────────────────────────────────────────────────
function MapController({ mapRef }: { mapRef: React.MutableRefObject<L.Map | null> }) {
  const map = useMap();
  useEffect(() => {
    mapRef.current = map;

    // Re-enable all interaction handlers after mount.
    map.scrollWheelZoom.enable();
    map.dragging.enable();
    map.touchZoom.enable();
    map.doubleClickZoom.enable();
    map.boxZoom.enable();
    map.keyboard.enable();

    const container = map.getContainer();
    if (container) {
      // Force correct inline styles — wins over any CSS rule.
      container.style.touchAction = 'none';
      container.style.pointerEvents = 'auto';

      // Add explicit non-passive listeners so Chrome keeps the entire event
      // chain non-passive, allowing Leaflet's own handlers to call
      // preventDefault() (required for scroll-wheel zoom to work without
      // also scrolling a parent, and for touch drag to not be hijacked).
      const noop = () => {};
      container.addEventListener('wheel',      noop, { passive: false, capture: true });
      container.addEventListener('touchstart', noop, { passive: false, capture: true });
      container.addEventListener('touchmove',  noop, { passive: false, capture: true });

      // ── ResizeObserver: call invalidateSize whenever the Leaflet container
      // changes dimensions (e.g. bottom-sheet drag on mobile, panel open/close).
      // Debounced via rAF; guarded by safeInvalidate so it never fires before
      // Leaflet has finished its own initialisation.
      let raTid: ReturnType<typeof requestAnimationFrame> | null = null;
      const ro = new ResizeObserver(() => {
        if (raTid !== null) cancelAnimationFrame(raTid);
        raTid = requestAnimationFrame(() => {
          safeInvalidateSize(map);
          try {
            map.scrollWheelZoom.enable();
            map.dragging.enable();
            map.touchZoom.enable();
            container.style.touchAction = 'none';
            container.style.pointerEvents = 'auto';
          } catch (_) {}
        });
      });
      ro.observe(container);

      // Delayed passes to beat post-mount CSS resets and slow mobile paints.
      // Each uses safeInvalidate so they are no-ops if the map isn't ready.
      const tid  = setTimeout(() => {
        map.scrollWheelZoom.enable();
        map.dragging.enable();
        map.touchZoom.enable();
        container.style.touchAction = 'none';
        container.style.pointerEvents = 'auto';
        safeInvalidateSize(map);
      }, 300);

      const tid2 = setTimeout(() => {
        safeInvalidateSize(map);
        try {
          map.dragging.enable();
          map.touchZoom.enable();
          container.style.touchAction = 'none';
        } catch (_) {}
      }, 700);

      return () => {
        clearTimeout(tid);
        clearTimeout(tid2);
        if (raTid !== null) cancelAnimationFrame(raTid);
        ro.disconnect();
        container.removeEventListener('wheel',      noop, { capture: true });
        container.removeEventListener('touchstart', noop, { capture: true });
        container.removeEventListener('touchmove',  noop, { capture: true });
      };
    }
  }, [map, mapRef]);
  return null;
}

// ─── Map bounds emitter ───────────────────────────────────────────────────────
// Listens for moveend/zoomend and calls onMapBoundsChange when active.
function MapBoundsEmitter({
  onMapBoundsChange,
  active,
}: {
  onMapBoundsChange: (b: { north: number; south: number; east: number; west: number }) => void;
  active: boolean;
}) {
  const map = useMap();
  useEffect(() => {
    if (!active) return;
    const emit = () => {
      const b = map.getBounds();
      onMapBoundsChange({
        north: b.getNorth(),
        south: b.getSouth(),
        east:  b.getEast(),
        west:  b.getWest(),
      });
    };
    map.on("moveend", emit);
    map.on("zoomend", emit);
    // Emit once immediately so the filter applies right away
    emit();
    return () => {
      map.off("moveend", emit);
      map.off("zoomend", emit);
    };
  }, [map, active, onMapBoundsChange]);
  return null;
}

// ─── Zoom controls widget ─────────────────────────────────────────────────────
function MapZoomControls({
  zoomIn,
  zoomOut,
  resetView,
}: {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
}) {
  return (
    <div className="absolute top-24 right-5 z-[1000] flex flex-col gap-1.5">
      <button
        onClick={zoomIn}
        aria-label="Zoom in"
        className="w-10 h-10 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        style={{ borderRadius: "var(--radius)" }}
      >
        <Plus size={17} />
      </button>
      <button
        onClick={zoomOut}
        aria-label="Zoom out"
        className="w-10 h-10 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        style={{ borderRadius: "var(--radius)" }}
      >
        <Minus size={17} />
      </button>
      <button
        onClick={resetView}
        aria-label="Reset view"
        title="Back to Austin"
        className="w-10 h-10 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-lg flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        style={{ borderRadius: "var(--radius)", marginTop: "2px" }}
      >
        <Navigation2 size={15} />
      </button>
    </div>
  );
}

// ─── Privacy circle radius — half mile ───────────────────────────────────────
const PRIVACY_RADIUS_M = 805; // 0.5 miles ≈ 804.67 m

// ─── MapView ──────────────────────────────────────────────────────────────────
export function MapView({
  darkMode,
  selectedNodeId,
  onNodeSelect,
  hideInternalPanel,
  previewOpen,
  listingPins,
  selectedPinId,
  hoveredPinId,
  carouselActiveId,
  onPinSelect,
  hideZoomControls,
  zoomRef,
  panOffset,
  panVerticalOffset,
  onMapBoundsChange,
  searchAsMapMoves,
  routeLine,
  selectedPlaceIds,
  showAreaOutlines,
  onPlaceClick,
}: {
  darkMode: boolean;
  selectedNodeId?: number | null;
  onNodeSelect?: (id: number | null) => void;
  hideInternalPanel?: boolean;
  previewOpen?: boolean;
  listingPins?: ListingPin[];
  selectedPinId?: string | null;
  hoveredPinId?: string | null;
  /** ID of the listing card currently centred in the map carousel (turns its pin white). */
  carouselActiveId?: string | null;
  onPinSelect?: (id: string | null) => void;
  hideZoomControls?: boolean;
  zoomRef?: React.MutableRefObject<{ zoomIn: () => void; zoomOut: () => void; resetView: () => void } | null>;
  /** Pixel offset to shift the selected pin right of the map-container centre. */
  panOffset?: number;
  /**
   * Pixel offset to shift the selected pin UP from the map-container centre.
   * Use this to centre the pin in the visible map area when a panel (e.g. bottom
   * sheet or listing detail) covers the bottom portion of the map.
   *
   * Formula: containerHeight/2 * (1 - visibleFraction)
   * A positive value moves the map centre DOWN so the pin appears ABOVE centre.
   */
  panVerticalOffset?: number;
  /**
   * Called with the current map bounds whenever the map is moved or zoomed
   * (only fires when searchAsMapMoves=true). Used to filter listings to the
   * visible map area.
   */
  onMapBoundsChange?: (bounds: { north: number; south: number; east: number; west: number }) => void;
  /** When true, the map emits bounds on every moveend/zoomend. */
  searchAsMapMoves?: boolean;
  /**
   * When set, draws a dashed route line from routeLine.from to routeLine.to
   * and flies the map to show both endpoints.
   */
  routeLine?: { from: [number, number]; to: [number, number] } | null;
  /** Shop by Neighborhood (prototype): ids of selected Areas / neighborhoods to outline + fit. */
  selectedPlaceIds?: string[];
  /** Draw faint outlines of every Listyo Area plus the 30-mile market circle. */
  showAreaOutlines?: boolean;
  /** Clicking a drawn Area / neighborhood shape. */
  onPlaceClick?: (placeId: string) => void;
}) {
  const mapRef = useRef<L.Map | null>(null);
  const useListingPins = listingPins && listingPins.length > 0;

  const selectedNode = mapNodes.find(n => n.id === selectedNodeId) ?? null;

  const tileUrl = darkMode
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

  // Fly to selected listing pin
  useEffect(() => {
    if (!useListingPins || !selectedPinId || !mapRef.current) return;
    const pin = listingPins!.find(p => p.id === selectedPinId);
    if (!pin) return;
    if (typeof pin.lat !== 'number' || typeof pin.lng !== 'number' ||
        isNaN(pin.lat) || isNaN(pin.lng)) return;
    const map = mapRef.current;

    const doFly = () => {
      try {
        if (!mapRef.current) return;
        if (!map.getCenter()) return;
        safeInvalidateSize(map);
        const mapSize = map.getSize();
        if (!mapSize || mapSize.x <= 0 || mapSize.y <= 0 ||
            isNaN(mapSize.x) || isNaN(mapSize.y)) return;
        const targetZoom = 15;
        const hOffset = panOffset ?? 0;
        const vOffset = panVerticalOffset ?? 0;
        const pt = map.project([pin.lat, pin.lng], targetZoom);
        if (!pt || isNaN(pt.x) || isNaN(pt.y)) return;
        // Shift centre right by hOffset (desktop panel) and DOWN by vOffset
        // so the pin appears at the vertical centre of the visible map area
        // (above the bottom sheet on mobile).
        const adjustedCenter = map.unproject(
          L.point(pt.x - hOffset, pt.y + vOffset),
          targetZoom,
        );
        if (!adjustedCenter || isNaN(adjustedCenter.lat) || isNaN(adjustedCenter.lng)) return;
        map.flyTo(adjustedCenter, targetZoom, { animate: true, duration: 0.85 });
      } catch (_) {
        try { mapRef.current?.setView([pin.lat, pin.lng], 15, { animate: false }); }
        catch (_2) { /* ignore */ }
      }
    };

    const raf = requestAnimationFrame(doFly);
    return () => cancelAnimationFrame(raf);
  }, [selectedPinId, previewOpen, useListingPins, panOffset, panVerticalOffset, listingPins]);

  // Legacy: fly to node
  useEffect(() => {
    if (useListingPins || selectedNodeId == null || !mapRef.current) return;
    const node = mapNodes.find(n => n.id === selectedNodeId);
    if (!node) return;
    const map = mapRef.current;
    if (!map.getCenter()) return;
    if (hideInternalPanel) {
      const offset = previewOpen ? 398 : 200;
      const targetZoom = 15;
      const pt = map.project([node.lat, node.lng], targetZoom);
      if (!pt || isNaN(pt.x) || isNaN(pt.y)) return;
      const adjustedCenter = map.unproject(L.point(pt.x - offset, pt.y), targetZoom);
      if (!adjustedCenter || isNaN(adjustedCenter.lat) || isNaN(adjustedCenter.lng)) return;
      map.flyTo(adjustedCenter, targetZoom, { animate: true, duration: 0.9 });
    } else {
      map.flyTo([node.lat, node.lng], 15, { animate: true, duration: 1 });
    }
  }, [selectedNodeId, previewOpen, hideInternalPanel, useListingPins]);

  const flyToNode = useCallback((node: NodeData) => {
    onNodeSelect?.(node.id);
    mapRef.current?.flyTo([node.lat, node.lng], 15, { animate: true, duration: 1 });
  }, [onNodeSelect]);

  const zoomIn    = () => mapRef.current?.zoomIn();
  const zoomOut   = () => mapRef.current?.zoomOut();
  const resetView = () => {
    const map = mapRef.current;
    if (!map) return;
    try {
      const center = map.getCenter();
      if (!center) return;
      map.flyTo(AUSTIN, DEFAULT_ZOOM, { animate: true, duration: 1 });
    } catch (e) {
      console.warn('Map not ready for resetView:', e);
    }
  };


  useEffect(() => {
    if (zoomRef) zoomRef.current = { zoomIn, zoomOut, resetView };
  });

  // ── Fly to show both route endpoints when routeLine changes ──────────────────
  useEffect(() => {
    if (!routeLine || !mapRef.current) return;
    const map = mapRef.current;
    try {
      map.invalidateSize({ animate: false });
      const sz = map.getSize();
      if (!sz || sz.x <= 0 || sz.y <= 0) return;
      const bounds = L.latLngBounds([routeLine.from, routeLine.to]).pad(0.25);
      map.flyToBounds(bounds, { animate: true, duration: 1.0 });
    } catch (_) {
      try { mapRef.current?.fitBounds(L.latLngBounds([routeLine.from, routeLine.to]).pad(0.25)); }
      catch (_2) { /* ignore */ }
    }
  }, [routeLine]);

  // ── Shop by Neighborhood: fit map to the selected shapes ───────────────────
  const selectedKey = (selectedPlaceIds ?? []).join("|");
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const b = combinedBounds(selectedPlaceIds ?? []);
    try {
      safeInvalidateSize(map);
      if (b) map.flyToBounds(L.latLngBounds(b).pad(0.08), { animate: true, duration: 0.8, paddingTopLeft: [panOffset ?? 0, 0] });
    } catch (_) { /* map not ready */ }
  }, [selectedKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const toLatLngs = (p: Place) => p.polygons.map(poly => poly.map(ring => ring.map(([lng, lat]) => [lat, lng] as [number, number])));
  const selectedPlaces = (selectedPlaceIds ?? []).map(id => PLACE_BY_ID.get(id)).filter(Boolean) as Place[];

  return (
    <div className="relative w-full h-full overflow-hidden">

      {/* ── Leaflet map ── */}
      <MapContainer
        center={AUSTIN}
        zoom={DEFAULT_ZOOM}
        minZoom={2}
        maxZoom={19}
        zoomControl={false}
        scrollWheelZoom={true}
        dragging={true}
        style={{ width: "100%", height: "100%" }}
        whenReady={(mapEvent) => {
          setTimeout(() => {
            mapEvent.target.invalidateSize();
          }, 100);
        }}
      >
        <TileLayer
          key={darkMode ? "dark" : "light"}
          url={tileUrl}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          maxZoom={19}
        />

        {/* Bounds emitter — only active when searchAsMapMoves is enabled */}
        {onMapBoundsChange && (
          <MapBoundsEmitter
            onMapBoundsChange={onMapBoundsChange}
            active={!!searchAsMapMoves}
          />
        )}

        {/* ── Shop by Neighborhood (prototype): market circle + Area outlines ── */}
        {showAreaOutlines && (
          <Polyline positions={MARKET_CIRCLE.map(([lng, lat]) => [lat, lng] as [number, number])}
            pathOptions={{ color: "#71717a", weight: 1.5, opacity: 0.7, dashArray: "6 6" }} interactive={false} />
        )}
        {showAreaOutlines && AREAS.map(area => (
          <Polygon key={`area-outline-${area.id}`} positions={toLatLngs(area)}
            pathOptions={{ color: "#71717a", weight: 1, opacity: 0.45, fillOpacity: 0.02, fillColor: "#71717a" }}
            eventHandlers={{ click: () => onPlaceClick?.(area.id) }}>
            <Tooltip sticky direction="top" opacity={0.9}>{area.name}</Tooltip>
          </Polygon>
        ))}
        {selectedPlaces.map(place => (
          <Polygon key={`sel-${place.id}`} positions={toLatLngs(place)}
            pathOptions={{ color: "#18181b", weight: 2.5, opacity: 0.9, fillColor: "#18181b", fillOpacity: 0.08 }}
            eventHandlers={{ click: () => onPlaceClick?.(place.id) }}>
            <Tooltip sticky direction="top" opacity={0.95}>{place.name}</Tooltip>
          </Polygon>
        ))}

        {/* Privacy circles — rendered UNDER pins for hideAddress listings.
            Clicking the circle opens the carousel just like a normal pin click.
            When a hideAddress circle is selected, all others are hidden.
            Selecting a regular (non-hideAddress) pin leaves all circles visible. */}
        {useListingPins && listingPins!
          .filter(p => p.hideAddress)
          .filter(p => {
            const activeId = carouselActiveId ?? selectedPinId;
            if (!activeId) return true; // nothing selected → show all circles
            // Only collapse circles when the selected pin is itself a hideAddress listing.
            // If a regular pin is selected, all privacy circles stay visible.
            const activePin = listingPins!.find(lp => lp.id === activeId);
            if (!activePin?.hideAddress) return true;
            return p.id === activeId; // hideAddress selected → show only its circle
          })
          .map((pin) => (
          <Circle
            key={`privacy-${pin.id}`}
            center={[pin.lat, pin.lng]}
            radius={PRIVACY_RADIUS_M}
            pathOptions={{
              // Always blue — selected state just increases weight/opacity for emphasis
              color:       "#3b82f6",
              fillColor:   "#3b82f6",
              fillOpacity: (carouselActiveId === pin.id || selectedPinId === pin.id) ? 0.22 : 0.13,
              weight:      (carouselActiveId === pin.id || selectedPinId === pin.id) ? 3   : 2,
              opacity:     (carouselActiveId === pin.id || selectedPinId === pin.id) ? 0.9 : 0.7,
              dashArray: undefined,
            }}
            eventHandlers={{ click: () => onPinSelect?.(carouselActiveId === pin.id ? null : pin.id) }}
          />
        ))}

        {/* Listing pins — in-radius = vivid red; out-of-radius = muted grey.
            hideAddress listings only show the privacy circle — no pin.
            carouselActiveId pin renders white to signal "currently in focus". */}
        {useListingPins && listingPins!.filter(p => !p.hideAddress).map((pin) => (
          <MemoMarker
            key={pin.id}
            pin={pin}
            isSelected={selectedPinId === pin.id && !carouselActiveId}
            isHovered={hoveredPinId === pin.id}
            isCarouselActive={carouselActiveId === pin.id}
            onPinSelect={onPinSelect}
          />
        ))}

        {/* Legacy node pins */}
        {!useListingPins && mapNodes.map(node => (
          <Marker
            key={node.id}
            position={[node.lat, node.lng]}
            icon={createNodeIcon(node.status, selectedNode?.id === node.id)}
            eventHandlers={{ click: () => flyToNode(node) }}
          />
        ))}

        {/* ── Waze-style Police Department pin ── */}
        <Marker
          position={[POLICE_STATION.lat, POLICE_STATION.lng]}
          icon={policeIcon}
        />

        {/* ── Current location pin ── */}
        <Marker
          position={[CURRENT_LOCATION.lat, CURRENT_LOCATION.lng]}
          icon={currentLocationIcon}
        />

        {/* ── Route line — drawn when Get Directions is active ── */}
        {routeLine && (
          <Polyline
            positions={[routeLine.from, routeLine.to]}
            pathOptions={{
              color: "#2563eb",
              weight: 4,
              opacity: 0.85,
              dashArray: "10 6",
              lineCap: "round",
              lineJoin: "round",
            }}
          />
        )}

        <MapController mapRef={mapRef} />
      </MapContainer>

      {/* ── CartoDB badge (bottom center) ── */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[1000] hidden md:flex items-center gap-2.5 bg-zinc-900/85 dark:bg-zinc-800/90 backdrop-blur-sm text-white rounded-full px-4 py-2 shadow-xl pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse flex-shrink-0" />
        <span style={{ fontSize: "12px" }} className="font-medium whitespace-nowrap">CartoDB tiles · MapBox ready</span>
        <span className="text-zinc-500 mx-0.5" style={{ fontSize: "12px" }}>·</span>
        <span style={{ fontSize: "12px" }} className="text-zinc-300 whitespace-nowrap">
          Swap <code className="font-mono text-amber-300 mx-1">TileLayer url</code> for your MapBox style URL when ready
        </span>
      </div>

      {selectedPlaces.length > 0 && (
        <div className="absolute bottom-3 left-3 z-[1000] rounded-full px-3 py-1 shadow"
          style={{ fontSize: 11, backgroundColor: "var(--card)", color: "var(--muted-foreground)", border: "1px solid var(--border)" }}>
          Boundaries are approximate
        </div>
      )}

      {/* ── Zoom + reset controls — TOP RIGHT ── */}
      {!hideZoomControls && (
        <MapZoomControls
          zoomIn={zoomIn}
          zoomOut={zoomOut}
          resetView={resetView}
        />
      )}
    </div>
  );
}