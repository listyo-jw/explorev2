import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapPin,
  Clock,
  Star,
  Sparkles,
  Plus,
  Minus,
  Navigation2,
  Maximize2,
  Minimize2,
  X,
  Eye,
  Search,
  ChevronDown,
  Check,
  Navigation,
  ChevronLeft,
  ChevronRight,
  Zap,
  Music,
  Briefcase,
  CalendarDays,
  Car,
  Sofa,
  Shirt,
  Trophy,
  Leaf,
  BookOpen,
  Package,
  Gift,
  SlidersHorizontal,
} from "lucide-react";
import { FloatingJoinButton } from "./ui/FloatingJoinButton";

/**
 * Add your Google Maps API key here to enable live Street View thumbnails + panoramas.
 * Get one at: https://developers.google.com/maps/documentation/javascript/get-api-key
 */
const GOOGLE_MAPS_API_KEY = "";

// ─── Types ────────────────────────────────────────────────────────────────────
type VenueType =
  | "flea-market"
  | "estate-sale"
  | "pawn-shop"
  | "consignment"
  | "thrift"
  | "antique"
  | "garage-sale"
  | "collectibles"
  | "police";

interface Venue {
  id: string;
  number: number;
  name: string;
  type: VenueType;
  description: string;
  editorial: string;
  address: string;
  neighborhood: string;
  hours: string;
  tags: string[];
  lat: number;
  lng: number;
  image: string;
  mustFind?: string;
  editorPick?: boolean;
}

// ─── Map constants ────────────────────────────────────────────────────────────
const AUSTIN_CENTER: [number, number] = [30.36, -97.74];
const AUSTIN_ZOOM = 11;

// ─── Quick location options ───────────────────────────────────────────────────
const QUICK_LOCATIONS = [
  { label: "Austin Metro Area", value: "Austin Metro Area" },
  { label: "Downtown Austin", value: "Downtown Austin, TX" },
  { label: "East Austin", value: "East Austin, TX" },
  { label: "South Austin", value: "South Austin, TX" },
  { label: "North Austin", value: "North Austin, TX" },
  { label: "West Austin", value: "West Austin, TX" },
  { label: "Round Rock, TX", value: "Round Rock, TX" },
  { label: "Cedar Park, TX", value: "Cedar Park, TX" },
  { label: "Pflugerville, TX", value: "Pflugerville, TX" },
];

// ─── Type metadata (greyscale) ────────────────────────────────────────────────
const TYPE_META: Record<VenueType, { label: string; badgeBg: string; badgeText: string; dotHex: string }> = {
  "flea-market":  { label: "Flea Market",   badgeBg: "#e4e4e7", badgeText: "#3f3f46", dotHex: "#a1a1aa" },
  "estate-sale":  { label: "Estate Sale",   badgeBg: "#e4e4e7", badgeText: "#3f3f46", dotHex: "#a1a1aa" },
  "pawn-shop":    { label: "Pawn Shop",     badgeBg: "#e4e4e7", badgeText: "#3f3f46", dotHex: "#a1a1aa" },
  "consignment":  { label: "Consignment",   badgeBg: "#e4e4e7", badgeText: "#3f3f46", dotHex: "#a1a1aa" },
  "thrift":       { label: "Thrift Store",  badgeBg: "#e4e4e7", badgeText: "#3f3f46", dotHex: "#a1a1aa" },
  "antique":      { label: "Antique Mall",  badgeBg: "#e4e4e7", badgeText: "#3f3f46", dotHex: "#a1a1aa" },
  "garage-sale":  { label: "Garage Sale",   badgeBg: "#e4e4e7", badgeText: "#3f3f46", dotHex: "#a1a1aa" },
  "collectibles": { label: "Collectibles",  badgeBg: "#e4e4e7", badgeText: "#3f3f46", dotHex: "#a1a1aa" },
  "police":       { label: "Police",        badgeBg: "#e4e4e7", badgeText: "#3f3f46", dotHex: "#a1a1aa" },
};

// ─── Venue data ───────────────────────────────────────────────────────────────
const VENUES: Venue[] = [
  {
    id: "v1", number: 1,
    name: "Austin Flea at Palmer Events",
    type: "flea-market",
    description: "The city's premier monthly flea draws over 200 curated vendors across the Palmer Events Center grounds — everything from mid-century furniture to hand-thrown ceramics.",
    editorial: "This is the anchor of Austin's second-hand scene. Arrive early; the good stuff walks out by 10am. The vintage denim row on the east lawn alone is worth the trip, and the food truck selection makes it an easy full-morning outing.",
    address: "900 Barton Springs Rd, Austin TX 78704",
    neighborhood: "Downtown / Barton Springs",
    hours: "Sat–Sun 9am–4pm · 1st weekend monthly",
    tags: ["Vintage", "Furniture", "Handmade", "Food Trucks"],
    lat: 30.2525, lng: -97.7485,
    image: "https://images.unsplash.com/photo-1608479709386-98826dbb642b?w=800&h=500&fit=crop",
    mustFind: "Vintage Levi's and 70s western shirts in the east vendors row",
    editorPick: true,
  },
  {
    id: "v2", number: 2,
    name: "Eastside Estate Liquidators",
    type: "estate-sale",
    description: "Austin's most reliable estate sale company runs weekend liquidations across East Austin homes, turning lifetimes of collected treasure into Friday-morning shopping events.",
    editorial: "Sales are posted Wednesday nights and draw lines by Friday morning. You'll find Depression glass, vintage Craftsman tools, and more. Subscribe to their mailing list — it's worth every email.",
    address: "2200 E 7th St, Austin TX 78702",
    neighborhood: "East Austin",
    hours: "Fri–Sat 8am–4pm · Sun 10am–2pm · event-based",
    tags: ["Furniture", "Kitchenware", "Tools", "Art"],
    lat: 30.2780, lng: -97.7100,
    image: "https://images.unsplash.com/photo-1745816455962-d903595dec3c?w=800&h=500&fit=crop",
    mustFind: "Mid-century barware and signed Texas art prints",
    editorPick: true,
  },
  {
    id: "v3", number: 3,
    name: "Gold King Pawn & Jewelry",
    type: "pawn-shop",
    description: "A South Congress institution for over 20 years — Gold King specializes in fine jewelry, watches, and musical instruments with surprisingly fair appraisals.",
    editorial: "Don't let the pawn shop label fool you. The jewelry case rivals small boutiques, and the rotating stock of guitars and amps attracts local musicians on a budget every single week.",
    address: "1510 S Congress Ave, Austin TX 78704",
    neighborhood: "South Congress (SoCo)",
    hours: "Mon–Sat 10am–7pm · Sun 12pm–5pm",
    tags: ["Jewelry", "Instruments", "Electronics", "Watches"],
    lat: 30.2510, lng: -97.7502,
    image: "https://images.unsplash.com/photo-1623042706077-378d25151ab3?w=800&h=500&fit=crop",
    mustFind: "Vintage Gibson and Fender guitars in the back instrument room",
  },
  {
    id: "v4", number: 4,
    name: "Round Rock Mega Flea Market",
    type: "flea-market",
    description: "A sprawling weekend market just north of Austin with hundreds of permanent and rotating vendor stalls selling everything from power tools to fresh-cut flowers.",
    editorial: "The scale here is unmatched in the metro area. Block out a full morning — the building alone takes 90 minutes to walk properly. The tool section and the bootleg-Mexican-candy aisle are already legendary.",
    address: "4500 E Palm Valley Blvd, Round Rock TX 78665",
    neighborhood: "Round Rock",
    hours: "Sat–Sun 8am–5pm",
    tags: ["Tools", "Clothing", "Electronics", "Produce"],
    lat: 30.5080, lng: -97.6780,
    image: "https://images.unsplash.com/photo-1770129157680-1846a80bd61f?w=800&h=500&fit=crop",
    mustFind: "The back tool shed — Snap-on and Craftsman sets at a fraction of retail",
    editorPick: true,
  },
  {
    id: "v5", number: 5,
    name: "Hyde Park Antique Mall",
    type: "antique",
    description: "A beloved two-story antique mall anchored in a historic Hyde Park building, home to 40+ permanent dealers in period furniture, ceramics, maps, and collectibles.",
    editorial: "Prices here reflect quality — this isn't a bargain bin — but the curation is extraordinary. The second-floor pottery selection and the vintage map dealer are unmissable for serious collectors.",
    address: "3110 Guadalupe St, Austin TX 78705",
    neighborhood: "Hyde Park",
    hours: "Mon–Sat 10am–6pm · Sun 11am–5pm",
    tags: ["Furniture", "Ceramics", "Maps", "Collectibles"],
    lat: 30.3065, lng: -97.7350,
    image: "https://images.unsplash.com/photo-1698604832436-0e7f2c89bf20?w=800&h=500&fit=crop",
    mustFind: "The Victorian silver flatware collection — second floor, northwest corner",
  },
  {
    id: "v6", number: 6,
    name: "Treasure City Thrift",
    type: "thrift",
    description: "Austin's quirkiest thrift store — a community staple in North Loop where the inventory changes daily and the finds are genuinely eclectic and unlike anywhere else.",
    editorial: "Part thrift shop, part art installation. Donations from Austin's creative class mean you'll encounter things here you won't find elsewhere. Thursdays see the freshest stock; get there early.",
    address: "2142 E 7th St, Austin TX 78702",
    neighborhood: "North Loop",
    hours: "Tue–Sun 11am–7pm",
    tags: ["Clothing", "Books", "Art", "Oddities"],
    lat: 30.3190, lng: -97.7225,
    image: "https://images.unsplash.com/photo-1768145488790-185e20abfd08?w=800&h=500&fit=crop",
    mustFind: "The spinning rack of vintage band tees near the back wall",
  },
  {
    id: "v7", number: 7,
    name: "Mueller Vintage & Resale",
    type: "consignment",
    description: "A bright, well-organized consignment warehouse in the Mueller district carrying mid-century modern furniture, lighting, and home goods from vetted local sellers.",
    editorial: "The layout makes it easy to shop — none of the cramped chaos of a typical resale shop. Every piece is photographed and listed online, so you can scout ahead. Monday drops are the freshest.",
    address: "1905 Aldrich St, Austin TX 78723",
    neighborhood: "Mueller",
    hours: "Wed–Sun 10am–6pm",
    tags: ["Mid-Century", "Furniture", "Lighting", "Rugs"],
    lat: 30.2950, lng: -97.7000,
    image: "https://images.unsplash.com/photo-1739134472894-16f657cb1aff?w=800&h=500&fit=crop",
    mustFind: "The lighting section — vintage pendants and sconces rarely seen elsewhere",
    editorPick: true,
  },
  {
    id: "v8", number: 8,
    name: "Westlake Consign & Design",
    type: "consignment",
    description: "Upscale consignment catering to the Westlake Hills set — quality furniture, designer clothing, and fine art on a strict 90-day inventory cycle that keeps the floor fresh.",
    editorial: "If you've wanted to furnish a room with quality pieces at 40–60% of retail, this is your destination. The intake process is curated, which keeps the floor quality consistently high.",
    address: "3601 Bee Cave Rd, Austin TX 78746",
    neighborhood: "Westlake Hills",
    hours: "Mon–Sat 10am–6pm",
    tags: ["Designer", "Furniture", "Art", "Clothing"],
    lat: 30.3200, lng: -97.8020,
    image: "https://images.unsplash.com/photo-1549221495-b7334f5f1234?w=800&h=500&fit=crop",
    mustFind: "The designer handbag case and the quarterly art consignment drops",
  },
  {
    id: "v9", number: 9,
    name: "South Congress Swap & Shop",
    type: "collectibles",
    description: "A weekly Sunday pop-up behind South Congress Books drawing 30–50 individual sellers with vinyl records, vintage clothing, cameras, and hand-picked curiosities.",
    editorial: "The vibe is neighborhood block party meets record fair. Sellers know each other and the prices are friendly. Go Sunday afternoon — by 1pm, sellers are motivated to clear their tables.",
    address: "1608 S Congress Ave, Austin TX 78704",
    neighborhood: "South Congress (SoCo)",
    hours: "Sun 10am–3pm · weekly, weather permitting",
    tags: ["Vinyl", "Vintage Clothing", "Books", "Cameras"],
    lat: 30.2430, lng: -97.7625,
    image: "https://images.unsplash.com/photo-1574661568587-92f8a6bacbf9?w=800&h=500&fit=crop",
    mustFind: "The vinyl bins — local collectors bring first pressings regularly",
  },
  {
    id: "v10", number: 10,
    name: "Cedar Park Community Flea",
    type: "flea-market",
    description: "A twice-monthly suburban flea in Cedar Park that punches well above its size with loyal community vendors bringing garage-sale discoveries and small-estate finds.",
    editorial: "Don't sleep on this one because it's outside the city limits. The outer suburbs have some of the densest garage-sale culture in the metro, and this flea concentrates the best of it. Every 2nd and 4th weekend.",
    address: "700 E Whitestone Blvd, Cedar Park TX 78613",
    neighborhood: "Cedar Park",
    hours: "Sat 8am–2pm · 2nd & 4th weekend monthly",
    tags: ["Garage Finds", "Tools", "Kids Items", "Electronics"],
    lat: 30.5050, lng: -97.8200,
    image: "https://images.unsplash.com/photo-1759669989594-c3d597155765?w=800&h=500&fit=crop",
    mustFind: "The outdoor vendor row — that's where the real garage-sale overflow lands",
  },
  {
    id: "v11", number: 11,
    name: "Pflugerville Estate Sales Co.",
    type: "estate-sale",
    description: "A boutique estate sale operation working the northeast suburbs — running 3–4 professionally staged weekend sales monthly across Pflugerville, Hutto, and Manor.",
    editorial: "These sales skew toward heavy-duty household items: woodworking equipment, garden tools, hunting and camping gear. Check their Thursday preview list before making the drive northeast.",
    address: "1500 Pecan St, Pflugerville TX 78660",
    neighborhood: "Pflugerville",
    hours: "Fri–Sat 8am–5pm · Sun 10am–2pm · event-based",
    tags: ["Tools", "Outdoors", "Furniture", "Collectibles"],
    lat: 30.4367, lng: -97.6200,
    image: "https://images.unsplash.com/photo-1711048090317-4ccd555851a0?w=800&h=500&fit=crop",
    mustFind: "Vintage power tools and mid-century woodworking collections",
  },
  {
    id: "v12", number: 12,
    name: "Burnet Road Bazaar",
    type: "collectibles",
    description: "A curated collective of independent vendors in a converted Brentwood strip mall — records, vintage electronics, comics, and pop-culture memorabilia under one roof.",
    editorial: "Think of this as a permanent dealer's room for collectors. The record section rivals dedicated vinyl stores, and rotating vendors bring niche obsessions — vintage computers, photography equipment, and rare board games.",
    address: "5610 Burnet Rd, Austin TX 78756",
    neighborhood: "Brentwood",
    hours: "Tue–Sun 11am–7pm",
    tags: ["Vinyl", "Comics", "Electronics", "Memorabilia"],
    lat: 30.3480, lng: -97.7420,
    image: "https://images.unsplash.com/photo-1607443362082-a9e9beb855f1?w=800&h=500&fit=crop",
    mustFind: "The Japanese import vinyl section and the 80s video game cabinet",
    editorPick: true,
  },
  {
    id: "v13", number: 13,
    name: "Sixth Street Pawn & Trade",
    type: "pawn-shop",
    description: "A high-volume pawn shop one block off 6th Street moving serious inventory in electronics, instruments, and jewelry — with knowledgeable staff who price to sell.",
    editorial: "The turnover here is rapid enough to justify weekly visits if you're hunting specific categories. The instrument wall changes every few days, and they're completely straightforward about pricing.",
    address: "710 E 6th St, Austin TX 78701",
    neighborhood: "East 6th",
    hours: "Mon–Sat 9am–7pm · Sun 11am–5pm",
    tags: ["Electronics", "Instruments", "Jewelry", "Bikes"],
    lat: 30.2695, lng: -97.7388,
    image: "https://images.unsplash.com/photo-1758995116121-60090f17ae20?w=800&h=500&fit=crop",
    mustFind: "The rotating electric guitar wall — new arrivals every week",
  },
  {
    id: "v14", number: 14,
    name: "Barton Hills Estate & Moving Sales",
    type: "garage-sale",
    description: "A neighborhood sale coordinator working the affluent Barton Hills area — organizing multi-family and estate moving sales where inventory skews high-quality and well-maintained.",
    editorial: "When wealthy neighborhoods clean house, the discards can be extraordinary. This coordinator publicizes events well, and the Barton Hills zip reliably delivers excellent furniture, tools, and art at moving-sale prices.",
    address: "3201 Barton Hills Dr, Austin TX 78704",
    neighborhood: "Barton Hills",
    hours: "Sat–Sun 8am–1pm · event-based, check listings",
    tags: ["Furniture", "Art", "Kitchen", "Outdoor Living"],
    lat: 30.2370, lng: -97.7715,
    image: "https://images.unsplash.com/photo-1709630998847-b573cfd70346?w=800&h=500&fit=crop",
    mustFind: "Quality outdoor furniture and gardening equipment in great condition",
  },
  {
    id: "v15", number: 15,
    name: "North Loop Record & Relics",
    type: "collectibles",
    description: "A neighborhood cornerstone blending a vinyl record shop with rotating vintage finds — cameras, toys, ephemera, and Texana collected by obsessive curators.",
    editorial: "The owners have been curating Austin's best secondhand scene for over a decade. It doubles as a community hangout. The Texana section — Austin music posters, UT memorabilia, vintage license plates — is unlike anything else in the city.",
    address: "3416 N Loop Blvd, Austin TX 78756",
    neighborhood: "North Loop",
    hours: "Mon–Sat 11am–7pm · Sun 12pm–5pm",
    tags: ["Vinyl", "Texana", "Cameras", "Vintage Toys"],
    lat: 30.3195, lng: -97.7210,
    image: "https://images.unsplash.com/photo-1608479709386-98826dbb642b?w=800&h=500&fit=crop",
    mustFind: "Original Armadillo World Headquarters posters — the holy grail of Austin Texana",
    editorPick: true,
  },
  {
    id: "v16", number: 16,
    name: "Austin Police Headquarters",
    type: "police",
    description: "The central headquarters of the Austin Police Department, located downtown near I-35 — providing city-wide law enforcement services and public safety resources.",
    editorial: "While not a marketplace, we've marked major public safety locations on the map for your awareness. APD headquarters offers fingerprinting services, lost & found, and public records requests during business hours.",
    address: "715 E 8th St, Austin TX 78701",
    neighborhood: "Downtown",
    hours: "Mon–Fri 8am–5pm · Emergency services 24/7",
    tags: ["Public Safety", "Services", "Downtown"],
    lat: 30.2697, lng: -97.7359,
    image: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&h=500&fit=crop",
  },
];

// ─── Map pin creators (greyscale) ─────────────────────────────────────────────
function createVenuePin(number: number, isSelected: boolean, isHovered: boolean): L.DivIcon {
  const bg     = isSelected ? "#18181b" : isHovered ? "#3f3f46" : "#71717a";
  const size   = isSelected ? 38 : isHovered ? 34 : 30;
  const fs     = isSelected ? 14 : isHovered ? 12 : 11;
  const shadow = isSelected
    ? "drop-shadow(0 4px 14px rgba(0,0,0,0.45))"
    : "drop-shadow(0 2px 8px rgba(0,0,0,0.25))";
  return L.divIcon({
    html: `<div style="display:flex;flex-direction:column;align-items:center;filter:${shadow};transition:all 0.15s ease;">
      <div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};border:2.5px solid white;display:flex;align-items:center;justify-content:center;">
        <span style="color:white;font-size:${fs}px;font-weight:700;line-height:1;">${number}</span>
      </div>
      <div style="width:2px;height:7px;background:${bg};"></div>
      <div style="width:5px;height:5px;border-radius:50%;background:${bg};"></div>
    </div>`,
    className: "",
    iconSize:   [size + 10, size + 15],
    iconAnchor: [(size + 10) / 2, size + 15],
  });
}

function createPoliceBadge(isSelected: boolean, isHovered: boolean): L.DivIcon {
  const size   = isSelected ? 48 : isHovered ? 44 : 40;
  const scale  = isSelected ? 1.1 : isHovered ? 1.05 : 1;
  const shadow = isSelected
    ? "drop-shadow(0 6px 20px rgba(0,0,0,0.45))"
    : "drop-shadow(0 3px 12px rgba(0,0,0,0.25))";

  const badgeSVG = `
    <svg width="${size}" height="${size * 1.15}" viewBox="0 0 100 115" style="filter:${shadow};transition:all 0.2s ease;transform:scale(${scale});">
      <path d="M50 5 L85 20 L85 45 Q85 75 50 105 Q15 75 15 45 L15 20 Z" fill="white" stroke="none"/>
      <defs>
        <linearGradient id="greyBadge${isSelected ? 'Sel' : ''}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:#71717a;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#3f3f46;stop-opacity:1" />
        </linearGradient>
        <linearGradient id="greyStar${isSelected ? 'Sel' : ''}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:#d4d4d8;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#a1a1aa;stop-opacity:1" />
        </linearGradient>
      </defs>
      <path d="M50 10 L82 24 L82 45 Q82 73 50 100 Q18 73 18 45 L18 24 Z" fill="url(#greyBadge${isSelected ? 'Sel' : ''})" stroke="none"/>
      <g transform="translate(50,45)">
        <path d="M0,-18 L4,-6 L16,-6 L6,2 L10,14 L0,6 L-10,14 L-6,2 L-16,-6 L-4,-6 Z" fill="url(#greyStar${isSelected ? 'Sel' : ''})" stroke="#71717a" stroke-width="0.8"/>
      </g>
      <ellipse cx="50" cy="108" rx="4" ry="3" fill="#71717a" opacity="0.4"/>
    </svg>`;

  return L.divIcon({
    html: badgeSVG,
    className: "",
    iconSize:   [size, size * 1.15],
    iconAnchor: [size / 2, size * 1.15],
  });
}

// ─── FlyController ────────────────────────────────────────────────────────────
function FlyController({ venue }: { venue: Venue | null }) {
  const map = useMap();
  useEffect(() => {
    if (venue) {
      map.flyTo([venue.lat, venue.lng], 15, { animate: true, duration: 0.7 });
    } else {
      map.flyTo(AUSTIN_CENTER, AUSTIN_ZOOM, { animate: true, duration: 0.5 });
    }
  }, [venue, map]);
  return null;
}

// ─── ZoomController ───────────────────────────────────────────────────────────
function ZoomController({ onZoomIn, onZoomOut, onReset }: { onZoomIn: () => void; onZoomOut: () => void; onReset: () => void }) {
  const map = useMap();
  useEffect(() => {
    (window as any).__placesMapZoomIn  = () => map.zoomIn();
    (window as any).__placesMapZoomOut = () => map.zoomOut();
    (window as any).__placesMapReset   = () => map.flyTo(AUSTIN_CENTER, AUSTIN_ZOOM, { animate: true, duration: 0.5 });
    return () => {
      delete (window as any).__placesMapZoomIn;
      delete (window as any).__placesMapZoomOut;
      delete (window as any).__placesMapReset;
    };
  }, [map]);
  return null;
}

// ─── MapCapture — tracks pin pixel position as map pans / zooms ───────────────
function MapCapture({ selectedVenue, onPixelUpdate }: {
  selectedVenue: Venue | null;
  onPixelUpdate: (pt: { x: number; y: number } | null) => void;
}) {
  const map   = useMap();
  const cbRef = useRef(onPixelUpdate);
  cbRef.current = onPixelUpdate;

  useEffect(() => {
    if (!selectedVenue) {
      cbRef.current(null);
      return;
    }
    const update = () => {
      const pt = map.latLngToContainerPoint([selectedVenue.lat, selectedVenue.lng]);
      cbRef.current({ x: pt.x, y: pt.y });
    };
    update();
    map.on("move",    update);
    map.on("zoomend", update);
    return () => {
      map.off("move",    update);
      map.off("zoomend", update);
    };
  }, [map, selectedVenue]);

  return null;
}

// ─── PinDetailCard ────────────────────────────────────────────────────────────
function PinDetailCard({ venue, pinPixel, containerSize, expanded, onExpandToggle, onClose, leftPanelWidth = 0, darkMode }: {
  venue: Venue;
  pinPixel: { x: number; y: number };
  containerSize: { w: number; h: number };
  expanded: boolean;
  onExpandToggle: () => void;
  onClose: () => void;
  leftPanelWidth?: number;
  darkMode?: boolean;
}) {
  const [svImgError, setSvImgError] = useState(false);
  const meta = TYPE_META[venue.type];

  const COMPACT_W  = 320;
  const EXPANDED_W = 440;
  const PIN_GAP    = 32;
  const TOP_GUARD  = 96;
  const MARGIN     = 12;
  const LEFT_SAFE  = leftPanelWidth + MARGIN;

  const cardW     = expanded ? EXPANDED_W : COMPACT_W;
  const approxH   = expanded ? 530 : 270;

  const rightX   = pinPixel.x + PIN_GAP;
  const leftX    = pinPixel.x - PIN_GAP - cardW;
  const useRight = rightX + EXPANDED_W <= containerSize.w - MARGIN || leftX < LEFT_SAFE;

  let x = useRight ? rightX : leftX;
  x = Math.max(LEFT_SAFE, Math.min(x, containerSize.w - cardW - MARGIN));

  let y = pinPixel.y - Math.round(approxH * 0.38);
  y = Math.max(TOP_GUARD, Math.min(y, containerSize.h - approxH - MARGIN));

  const svThumbUrl = GOOGLE_MAPS_API_KEY
    ? `https://maps.googleapis.com/maps/api/streetview?size=440x180&location=${venue.lat},${venue.lng}&pitch=5&key=${GOOGLE_MAPS_API_KEY}`
    : null;

  const svEmbedUrl = GOOGLE_MAPS_API_KEY
    ? `https://www.google.com/maps/embed/v1/streetview?key=${GOOGLE_MAPS_API_KEY}&location=${venue.lat},${venue.lng}&pitch=0&fov=90`
    : `https://maps.google.com/maps?q=${venue.lat},${venue.lng}&hl=en&z=17&output=embed`;

  return (
    <div
      style={{ position: "absolute", left: x, top: y, width: cardW, zIndex: 1000 }}
      className="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-700 overflow-hidden"
    >
      <div className="flex items-center justify-between px-card py-2 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="rounded-full px-2 py-0.5 flex-shrink-0"
            style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", background: meta.badgeBg, color: meta.badgeText }}
          >
            {meta.label}
          </span>
          <span className="text-zinc-400 dark:text-zinc-500 flex-shrink-0" style={{ fontSize: 11 }}>
            #{venue.number}
          </span>
          {venue.editorPick && (
            <span className="flex items-center gap-0.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 rounded-full px-1.5 py-0.5 flex-shrink-0" style={{ fontSize: 9, fontWeight: 700 }}>
              <Star size={8} fill="currentColor" /> Pick
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5 flex-shrink-0">
          <button
            onClick={onExpandToggle}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title={expanded ? "Collapse" : "Expand for Street View"}
          >
            {expanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title="Close"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {expanded ? (
        <div style={{ height: 300 }}>
          <iframe
            src={svEmbedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            allowFullScreen
            title={`Street View near ${venue.name}`}
          />
        </div>
      ) : (
        <div className="relative overflow-hidden" style={{ height: 155 }}>
          {svThumbUrl && !svImgError ? (
            <img
              src={svThumbUrl}
              alt={`Street View near ${venue.name}`}
              className="w-full h-full object-cover"
              onError={() => setSvImgError(true)}
            />
          ) : (
            <img
              src={venue.image}
              alt={venue.name}
              className="w-full h-full object-cover"
            />
          )}
          <button
            onClick={onExpandToggle}
            className="absolute bottom-2 right-2 flex items-center gap-1.5 bg-black/55 hover:bg-black/75 text-white rounded-md px-2.5 py-1.5 backdrop-blur-sm transition-colors"
            style={{ fontSize: 11, fontWeight: 600 }}
          >
            <Eye size={11} />
            {GOOGLE_MAPS_API_KEY ? "Street View" : "Map View"}
          </button>
        </div>
      )}

      <div className="px-card py-3">
        <h3 className="text-zinc-900 dark:text-zinc-100 mb-1.5" style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.2 }}>
          {venue.name}
        </h3>
        <div className="flex flex-col gap-0.5 mb-2">
          <div className="flex items-start gap-1.5 text-zinc-500 dark:text-zinc-400" style={{ fontSize: 12 }}>
            <MapPin size={11} className="flex-shrink-0 mt-0.5" />
            <span>{venue.address}</span>
          </div>
          <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400" style={{ fontSize: 12 }}>
            <Clock size={11} className="flex-shrink-0" />
            <span>{venue.hours}</span>
          </div>
        </div>

        {expanded && (
          <div style={{ display: "contents" }}>
            <p className="text-zinc-600 dark:text-zinc-400 mb-2" style={{ fontSize: 13, lineHeight: 1.5 }}>
              {venue.description}
            </p>
            {venue.mustFind && (
              <div className="flex items-start gap-1.5 mb-2.5">
                <Sparkles size={12} className="flex-shrink-0 mt-0.5 text-zinc-400" />
                <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: 12, lineHeight: 1.4 }}>
                  <span className="text-zinc-400 dark:text-zinc-500">What to look for: </span>
                  {venue.mustFind}
                </p>
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">
              {venue.tags.map(tag => (
                <span key={tag} className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-full px-2 py-0.5" style={{ fontSize: 11 }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export function PlacesView({ darkMode }: { darkMode?: boolean }) {
  const [selectedId,    setSelectedId   ] = useState<string | null>(null);
  const [hoveredId,     setHoveredId    ] = useState<string | null>(null);
  const [filterType,    setFilterType   ] = useState<VenueType | "all">("all");
  const [windowWidth,   setWindowWidth  ] = useState(window.innerWidth);
  const [pinPixel,      setPinPixel     ] = useState<{ x: number; y: number } | null>(null);
  const [cardExpanded,  setCardExpanded ] = useState(false);
  const [containerSize, setContainerSize] = useState({ w: 0, h: 0 });
  const [searchQuery,   setSearchQuery  ] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("Austin Metro Area");
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [locationCustom, setLocationCustom] = useState("");
  const [stickyTopBarHeight] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [selectedSort, setSelectedSort] = useState<"name" | "type" | "pick">("name");
  const [sortOpen, setSortOpen] = useState(false);
  const [sortPos, setSortPos] = useState({ top: 0, left: 0 });
  const sortBtnRef = useRef<HTMLButtonElement>(null);
  const sortDropRef = useRef<HTMLDivElement>(null);

  const cardRefs        = useRef<Record<string, HTMLDivElement | null>>({});
  const listRef         = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const locationPickerRef = useRef<HTMLDivElement>(null);
  const stickyTopBarRef = useRef<HTMLDivElement>(null); // kept for type safety but unused
  const pillsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setContainerSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setCardExpanded(false);
      setPinPixel(null);
    }
  }, [selectedId]);

  const onPixelUpdate = useCallback((pt: { x: number; y: number } | null) => {
    setPinPixel(pt);
  }, []);



  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (locationPickerRef.current && !locationPickerRef.current.contains(e.target as Node)) {
        setLocationPickerOpen(false);
      }
    };
    if (locationPickerOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [locationPickerOpen]);

  const updatePillScroll = () => {
    const el = pillsRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
  };

  const scrollPillsLeft = () => {
    pillsRef.current?.scrollBy({ left: -200, behavior: "smooth" });
    setTimeout(updatePillScroll, 300);
  };

  const scrollPillsRight = () => {
    pillsRef.current?.scrollBy({ left: 200, behavior: "smooth" });
    setTimeout(updatePillScroll, 300);
  };

  useEffect(() => {
    const el = pillsRef.current;
    if (!el) return;
    setTimeout(() => updatePillScroll(), 100);
    const ro = new ResizeObserver(() => updatePillScroll());
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setTimeout(() => updatePillScroll(), 100);
  }, [filterType]);

  useEffect(() => {
    if (!sortOpen) return;
    const handler = (e: MouseEvent) => {
      if (sortDropRef.current && !sortDropRef.current.contains(e.target as Node) &&
          sortBtnRef.current && !sortBtnRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [sortOpen]);

  const isSmall   = windowWidth < 1024;
  const isDesktop = windowWidth >= 1024;
  const listPanelWidth = 750; // matches Explore's LISTINGS_DEFAULT_W

  const selectedVenue  = VENUES.find(v => v.id === selectedId) ?? null;

  const filteredVenues = VENUES.filter(v => {
    if (filterType !== "all" && v.type !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return v.name.toLowerCase().includes(q) ||
             v.description.toLowerCase().includes(q) ||
             v.editorial.toLowerCase().includes(q) ||
             v.neighborhood.toLowerCase().includes(q) ||
             v.tags.some(tag => tag.toLowerCase().includes(q));
    }
    return true;
  }).sort((a, b) => {
    if (selectedSort === "pick") {
      if (a.editorPick && !b.editorPick) return -1;
      if (!a.editorPick && b.editorPick) return 1;
    }
    if (selectedSort === "type") return a.type.localeCompare(b.type);
    return a.name.localeCompare(b.name);
  });

  const usedTypes      = Array.from(new Set(VENUES.map(v => v.type)));

  const scrollToCard = (id: string) => {
    cardRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCardClick = (id: string) => {
    setSelectedId(id === selectedId ? null : id);
    setCardExpanded(false);
  };

  const handlePinClick = (id: string) => {
    const next = id === selectedId ? null : id;
    setSelectedId(next);
    setCardExpanded(false);
    if (next && isSmall) {
      setTimeout(() => scrollToCard(next), 100);
    }
  };

  const tileUrl = darkMode
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

  const renderCard = (venue: Venue) => {
    const meta       = TYPE_META[venue.type];
    const isSelected = venue.id === selectedId;
    const isHovered  = venue.id === hoveredId;

    return (
      <div
        key={venue.id}
        ref={el => { cardRefs.current[venue.id] = el; }}
        onMouseEnter={() => setHoveredId(venue.id)}
        onMouseLeave={() => setHoveredId(null)}
        onClick={() => handleCardClick(venue.id)}
        className={`group cursor-pointer border-b border-zinc-100 dark:border-zinc-800 transition-colors ${
          isSelected
            ? "bg-zinc-50 dark:bg-zinc-900/60"
            : isHovered
            ? "bg-zinc-50/70 dark:bg-zinc-900/30"
            : "bg-white dark:bg-zinc-950"
        }`}
      >
        <div className="relative overflow-hidden" style={{ height: 200 }}>
          <img
            src={venue.image}
            alt={venue.name}
            className={`w-full h-full object-cover transition-transform duration-500 ${isHovered || isSelected ? "scale-105" : "scale-100"}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <div
            className="absolute bottom-3 left-3 flex items-center justify-center rounded-full border-2 border-white shadow-lg"
            style={{ width: 24, height: 24, background: isSelected ? "#18181b" : "#71717a", fontSize: 11, fontWeight: 700, color: "white", transition: "background 0.2s" }}
          >
            {venue.number}
          </div>
          {venue.editorPick && (
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 rounded-full px-2 py-0.5 shadow" style={{ fontSize: 11, fontWeight: 700 }}>
              <Star size={10} fill="currentColor" />
              Editor's Pick
            </div>
          )}
          <div className="absolute bottom-3 left-10 text-white/90">
            <span style={{ fontSize: 13, fontWeight: 500, textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}>
              {venue.neighborhood}
            </span>
          </div>
        </div>

        <div className="px-card py-4">
          <div className="flex items-center gap-2 mb-2">
            <span
              className="rounded-full px-2.5 py-0.5"
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", background: meta.badgeBg, color: meta.badgeText }}
            >
              {meta.label}
            </span>
            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: meta.dotHex }} />
          </div>

          <h3
            className="text-zinc-900 dark:text-zinc-100 mb-0.5 transition-colors"
            style={{ fontSize: 18, fontWeight: isSelected ? 800 : 700, lineHeight: 1.25 }}
          >
            {venue.name}
          </h3>

          <p className="text-zinc-600 dark:text-zinc-400 mt-2 mb-3" style={{ fontSize: 14, lineHeight: 1.6 }}>
            {venue.description}
          </p>

          <p className="text-zinc-500 dark:text-zinc-500 mb-3 italic" style={{ fontSize: 13, lineHeight: 1.6, borderLeft: "3px solid #e5e7eb", paddingLeft: 10 }}>
            {venue.editorial}
          </p>

          {venue.mustFind && (
            <div className="flex items-start gap-1.5 mb-3">
              <Sparkles size={13} className="flex-shrink-0 mt-0.5 text-zinc-400" />
              <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.4 }}>
                <span className="text-zinc-400 dark:text-zinc-500" style={{ fontWeight: 400 }}>What to look for: </span>
                {venue.mustFind}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-1 mb-3">
            <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 py-0.5">
              <MapPin size={12} className="flex-shrink-0" />
              <span style={{ fontSize: 12 }}>{venue.address}</span>
            </div>
            <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 py-0.5">
              <Clock size={12} className="flex-shrink-0" />
              <span style={{ fontSize: 12 }}>{venue.hours}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {venue.tags.map(tag => (
              <span
                key={tag}
                className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-full px-2.5 py-0.5"
                style={{ fontSize: 11 }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const mapEl = (
    <MapContainer
      key="places-map"
      center={AUSTIN_CENTER}
      zoom={AUSTIN_ZOOM}
      style={{ width: "100%", height: "100%" }}
      zoomControl={false}
      whenReady={() => {
        setTimeout(() => { window.dispatchEvent(new Event("resize")); }, 100);
      }}
    >
      <TileLayer
        url={tileUrl}
        attribution='&copy; <a href="https://carto.com/">CARTO</a>'
      />
      <FlyController venue={selectedVenue} />
      <ZoomController onZoomIn={() => {}} onZoomOut={() => {}} onReset={() => {}} />
      <MapCapture selectedVenue={selectedVenue} onPixelUpdate={onPixelUpdate} />
      {VENUES.map(venue => {
        if (filterType !== "all" && venue.type !== filterType) return null;
        const isSel = venue.id === selectedId;
        const isHov = venue.id === hoveredId;
        return (
          <Marker
            key={venue.id}
            position={[venue.lat, venue.lng]}
            icon={venue.type === "police" ? createPoliceBadge(isSel, isHov) : createVenuePin(venue.number, isSel, isHov)}
            eventHandlers={{
              click:     () => handlePinClick(venue.id),
              mouseover: () => setHoveredId(venue.id),
              mouseout:  () => setHoveredId(null),
            }}
          />
        );
      })}
    </MapContainer>
  );

  const sortOptions: { id: "name" | "type" | "pick"; label: string }[] = [
    { id: "name", label: "Name A → Z" },
    { id: "type", label: "By Type"    },
    { id: "pick", label: "Editor's Picks First" },
  ];

  const headerContent = (_compact = false) => (
    <div className="flex-shrink-0 bg-white dark:bg-zinc-950">

      <div className="flex items-center gap-2 px-4 py-3 bg-white dark:bg-black border-b border-zinc-100 dark:border-zinc-800">
        <button
          onClick={scrollPillsLeft}
          disabled={!canScrollLeft}
          className={`flex-shrink-0 w-9 h-9 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all ${canScrollLeft ? "opacity-100 cursor-pointer" : "opacity-0 pointer-events-none"}`}>
          <ChevronLeft size={16} />
        </button>
        <div className="flex-1 overflow-hidden min-w-0 relative">
          <div ref={pillsRef} onScroll={updatePillScroll}
            className="flex items-center gap-2 overflow-x-auto"
            style={{ scrollbarWidth: "none", paddingRight: canScrollRight ? "44px" : "0" }}>
            <button
              onClick={() => setFilterType("all")}
              className={`flex-shrink-0 h-9 flex items-center px-3 border transition-colors whitespace-nowrap ${
                filterType === "all"
                  ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white border-zinc-100 dark:border-zinc-800"
                  : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
              }`}
              style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-medium)", borderRadius: "24px" }}>
              All
            </button>
            {usedTypes.map(type => {
              const meta = TYPE_META[type];
              const isActive = filterType === type;
              return (
                <button
                  key={type}
                  onClick={() => setFilterType(isActive ? "all" : type)}
                  className={`flex-shrink-0 h-9 flex items-center px-3 border transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white border-zinc-100 dark:border-zinc-800"
                      : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  }`}
                  style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-medium)", borderRadius: "24px" }}>
                  {meta.label}
                </button>
              );
            })}
          </div>
          {canScrollRight && (
            <div className="absolute right-0 top-0 bottom-0 flex items-center justify-end bg-white dark:bg-zinc-900" style={{ width: "44px" }}>
              <button onClick={scrollPillsRight}
                className="w-9 h-9 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer">
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between px-4 bg-white dark:bg-black border-b border-zinc-100 dark:border-zinc-800"
        style={{ paddingTop: "14px", paddingBottom: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
        <span className="text-zinc-900 dark:text-white"
          style={{ fontSize: "21px", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-medium)" }}>
          {filteredVenues.length} Venue{filteredVenues.length !== 1 ? "s" : ""}
          {filterType !== "all" && ` · ${TYPE_META[filterType]?.label}`}
        </span>
        <button ref={sortBtnRef}
          onClick={() => {
            if (!sortOpen && sortBtnRef.current) {
              const r = sortBtnRef.current.getBoundingClientRect();
              setSortPos({ top: r.bottom + 6, left: r.right });
            }
            setSortOpen(o => !o);
          }}
          className="flex items-center gap-1.5 border border-zinc-200 dark:border-zinc-800 px-3 h-9 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 bg-white dark:bg-zinc-900 transition-colors whitespace-nowrap"
          style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", borderRadius: "var(--radius)" }}>
          {sortOptions.find(s => s.id === selectedSort)?.label}
          <ChevronDown size={12} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full w-full">
      {isSmall ? (
        <div style={{ display: "contents" }}>
          <div className="relative flex-shrink-0 overflow-hidden bg-zinc-100 dark:bg-zinc-900" style={{ height: "40%" }}>
            <div className="absolute inset-0 z-0">{mapEl}</div>

            <div className="absolute z-20 left-2 right-2 top-2 pointer-events-none flex flex-col gap-2">
              <div className="flex items-center gap-2 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm border border-zinc-200 dark:border-zinc-700 rounded-full px-4 py-2.5 shadow-md pointer-events-auto">
                <Search size={16} className="text-zinc-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search venues..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-500 outline-none min-w-0"
                  style={{ fontSize: "14px" }}
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="text-zinc-400 hover:text-zinc-600 flex-shrink-0">
                    <X size={14} />
                  </button>
                )}
              </div>

              <div ref={locationPickerRef} className="relative">
                <button
                  onClick={(e) => { e.stopPropagation(); setLocationPickerOpen(o => !o); }}
                  className="flex items-center gap-1.5 h-9 px-3 rounded-full border border-zinc-200/80 dark:border-zinc-700/80 shadow-lg bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm text-zinc-700 dark:text-zinc-200 hover:bg-white dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
                  style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-medium)" }}>
                  <MapPin size={13} style={{ color: "#16a34a" }} className="flex-shrink-0" />
                  <span>{selectedLocation.split(",")[0]}</span>
                  <ChevronDown size={12} className="text-zinc-400 flex-shrink-0" />
                </button>
                {locationPickerOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-xl z-50 overflow-hidden" style={{ minWidth: 220, borderRadius: "8px" }}>
                    <button className="w-full flex items-center gap-2.5 px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors border-b border-zinc-100 dark:border-zinc-800 text-left"
                      onClick={() => { setSelectedLocation("Current Location"); setLocationPickerOpen(false); }} style={{ fontSize: "13px" }}>
                      <Navigation size={13} className="text-[#090] flex-shrink-0" />
                      <span className="text-zinc-800 dark:text-zinc-200">Use current location</span>
                    </button>
                    {QUICK_LOCATIONS.map(loc => (
                      <button key={loc.value}
                        className={`w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left ${selectedLocation === loc.value ? "bg-zinc-50 dark:bg-zinc-800/60" : ""}`}
                        onClick={() => { setSelectedLocation(loc.value); setLocationPickerOpen(false); }} style={{ fontSize: "13px" }}>
                        <MapPin size={12} className={`flex-shrink-0 ${selectedLocation === loc.value ? "text-green-600" : "text-zinc-400"}`} />
                        <span className={selectedLocation === loc.value ? "text-zinc-900 dark:text-white" : "text-zinc-600 dark:text-zinc-400"}>{loc.label}</span>
                        {selectedLocation === loc.value && <Check size={12} className="ml-auto text-green-600 flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="absolute z-20 right-2 bottom-8 flex flex-col gap-3 pointer-events-none">
              <button onClick={() => (window as any).__placesMapZoomIn?.()} aria-label="Zoom in" className="w-9 h-9 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl shadow-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors pointer-events-auto">
                <Plus size={15} />
              </button>
              <button onClick={() => (window as any).__placesMapZoomOut?.()} aria-label="Zoom out" className="w-9 h-9 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl shadow-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors pointer-events-auto">
                <Minus size={17} />
              </button>
              <button onClick={() => (window as any).__placesMapReset?.()} aria-label="Reset view" className="w-9 h-9 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl shadow-lg flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors pointer-events-auto">
                <Navigation2 size={14} />
              </button>
            </div>
          </div>

          <div className="relative flex-1 overflow-y-auto bg-white dark:bg-zinc-950 z-10" style={{ scrollbarWidth: "thin" }} ref={listRef}>
            {headerContent(true)}
            {filteredVenues.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-zinc-400" style={{ fontSize: 14 }}>No venues match this filter.</div>
            ) : (
              filteredVenues.map(renderCard)
            )}
          </div>
        </div>
      ) : (
        <div ref={mapContainerRef} className="relative flex-1 overflow-hidden">

          {/* ── Floating Join / Sign In button (shared, fixed top-right) ── */}
          <FloatingJoinButton />



          <div className="absolute inset-0 z-0">{mapEl}</div>

          {!isDesktop && (
            <div className="absolute z-20 left-4 top-4 right-4 flex flex-col gap-4">
              <div ref={locationPickerRef} className="relative">
                <div className="flex items-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-full overflow-hidden shadow-md">
                  <div className="flex items-center gap-2 flex-1 px-4 py-2.5 min-w-0">
                    <Search size={15} className="text-zinc-400 flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Search venues..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="flex-1 bg-transparent text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-500 outline-none min-w-0"
                      style={{ fontSize: "13px" }}
                    />
                    {searchQuery && (
                      <button onClick={() => setSearchQuery("")} className="text-zinc-400 hover:text-zinc-600 flex-shrink-0">
                        <X size={13} />
                      </button>
                    )}
                  </div>
                  <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-700 flex-shrink-0" />
                  <button
                    onClick={(e) => { e.stopPropagation(); setLocationPickerOpen(o => !o); }}
                    className="flex items-center gap-2 px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors flex-shrink-0"
                  >
                    <MapPin size={14} className="text-[#090] flex-shrink-0" />
                    <span className="text-zinc-800 dark:text-zinc-200 whitespace-nowrap" style={{ fontSize: "13px" }}>
                      {selectedLocation.split(",")[0]}
                    </span>
                    <ChevronDown size={12} className="text-zinc-400 flex-shrink-0" />
                  </button>
                  {locationPickerOpen && (
                    <div className="absolute top-full mt-2 right-0 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-xl z-50 overflow-hidden" style={{ minWidth: 230, borderRadius: "8px" }}>
                      <button
                        className="w-full flex items-center gap-2.5 px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors border-b border-zinc-100 dark:border-zinc-800 text-left"
                        onClick={() => { setSelectedLocation("Current Location"); setLocationPickerOpen(false); }}
                        style={{ fontSize: "13px" }}
                      >
                        <Navigation size={13} className="text-[#090] flex-shrink-0" />
                        <span className="text-zinc-800 dark:text-zinc-200">Use current location</span>
                      </button>
                      {QUICK_LOCATIONS.map(loc => (
                        <button
                          key={loc.value}
                          className={`w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left ${selectedLocation === loc.value ? "bg-zinc-50 dark:bg-zinc-800/60" : ""}`}
                          onClick={() => { setSelectedLocation(loc.value); setLocationPickerOpen(false); }}
                          style={{ fontSize: "13px" }}
                        >
                          <MapPin size={12} className={`flex-shrink-0 ${selectedLocation === loc.value ? "text-[#090]" : "text-zinc-400"}`} />
                          <span className={selectedLocation === loc.value ? "text-zinc-900 dark:text-white" : "text-zinc-600 dark:text-zinc-400"}>{loc.label}</span>
                          {selectedLocation === loc.value && <Check size={12} className="ml-auto text-[#090] flex-shrink-0" />}
                        </button>
                      ))}
                      <div className="px-3 py-2.5 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-800 rounded-full px-3 py-1.5">
                          <Search size={12} className="text-zinc-400 flex-shrink-0" />
                          <input
                            type="text"
                            placeholder="Enter city or zip…"
                            value={locationCustom}
                            onChange={e => setLocationCustom(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === "Enter" && locationCustom.trim()) {
                                setSelectedLocation(locationCustom.trim());
                                setLocationPickerOpen(false);
                                setLocationCustom("");
                              }
                            }}
                            className="flex-1 bg-transparent outline-none text-zinc-800 dark:text-zinc-200 placeholder-zinc-400"
                            style={{ fontSize: "12px" }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/80 rounded-full px-3 py-2 shadow-lg">
                <div className="flex items-center gap-2 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
                  <button onClick={() => setFilterType("all")}
                    className={`flex-shrink-0 h-8 flex items-center px-3 border transition-colors whitespace-nowrap ${filterType === "all" ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white border-zinc-100 dark:border-zinc-800" : "bg-white/80 dark:bg-zinc-900/80 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"}`}
                    style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-medium)", borderRadius: "24px" }}>
                    All
                  </button>
                  {usedTypes.map(type => {
                    const meta = TYPE_META[type];
                    const isActive = filterType === type;
                    return (
                      <button key={type} onClick={() => setFilterType(isActive ? "all" : type)}
                        className={`flex-shrink-0 h-8 flex items-center px-3 border transition-colors whitespace-nowrap ${isActive ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white border-zinc-100 dark:border-zinc-800" : "bg-white/80 dark:bg-zinc-900/80 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"}`}
                        style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-medium)", borderRadius: "24px" }}>
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {!isDesktop && (
            <div className="absolute z-20 right-3.5 bottom-14 flex flex-col gap-3">
              <button onClick={() => (window as any).__placesMapZoomIn?.()} aria-label="Zoom in" className="w-10 h-10 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl shadow-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                <Plus size={17} />
              </button>
              <button onClick={() => (window as any).__placesMapZoomOut?.()} aria-label="Zoom out" className="w-10 h-10 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl shadow-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                <Minus size={17} />
              </button>
              <button onClick={() => (window as any).__placesMapReset?.()} aria-label="Reset view" className="w-10 h-10 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl shadow-lg flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                <Navigation2 size={15} />
              </button>
            </div>
          )}

          <div
            className={`absolute z-10 flex flex-col transition-all duration-200 ${!isDesktop ? "rounded-xl overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-800" : ""}`}
            style={isDesktop
              ? { top: 0, left: 0, bottom: 0, width: listPanelWidth }
              : { top: 152, left: 16, right: 16, bottom: 16 }
            }
          >
            <div ref={listRef} className="flex-1 overflow-y-auto bg-white dark:bg-zinc-950" style={{ scrollbarWidth: "thin" }}>
              {headerContent(false)}
              {filteredVenues.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-zinc-400" style={{ fontSize: 14 }}>No venues match this filter.</div>
              ) : (
                filteredVenues.map(renderCard)
              )}
            </div>
          </div>

          {selectedVenue && pinPixel && containerSize.w > 0 && (
            <PinDetailCard
              venue={selectedVenue}
              pinPixel={pinPixel}
              containerSize={containerSize}
              expanded={cardExpanded}
              onExpandToggle={() => setCardExpanded(e => !e)}
              onClose={() => setSelectedId(null)}
              leftPanelWidth={isDesktop ? listPanelWidth + 16 : 0}
              darkMode={darkMode}
            />
          )}
        </div>
      )}

      {sortOpen && createPortal(
        <div ref={sortDropRef} className="fixed bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-xl z-[9999] overflow-hidden"
          style={{ top: sortPos.top, right: typeof window !== "undefined" ? window.innerWidth - sortPos.left : 0, borderRadius: "var(--radius)", minWidth: 180 }}>
          {sortOptions.map(opt => (
            <button key={opt.id} onClick={() => { setSelectedSort(opt.id); setSortOpen(false); }}
              className={`w-full text-left px-4 py-2.5 transition-colors ${selectedSort === opt.id ? "bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white" : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"}`}
              style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}>
              {opt.label}
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
}
