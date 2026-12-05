/**
 * ListingsScrollPanel — shared base for SavedView and RecentsView.
 *
 * Accepts an explicit `ids` array (the ordered listing IDs to display)
 * and a `viewTitle` string instead of a `mode` prop.  Neither SavedView
 * nor RecentsView need any branching logic; they are thin wrappers that
 * just pass the right constants down here.
 */
import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate, useLocation } from "react-router";
import { useAppContext } from "../AppContext";
import { useMobileSidebar } from "../contexts/MobileSidebarContext";
// MobileSidebarPanel removed — rendered once globally by MainLayout via <MobileSidebar />
import { MapView } from "./MapView";
import { MapboxMapView } from "./MapboxMapView";
import { NeighborhoodPicker } from "./NeighborhoodPicker";
import { matchesSelectedPlaces, placeLabel } from "./geo/places";
import { ALL_LISTINGS, BATCH_SIZE, INITIAL_COUNT, ListingItem, getPrivacyLocation } from "./listingsData";
import { ListingDetail } from "./ListingDetail";
import logoImage from "figma:asset/ecc9adea65c180b0e4a86ca88b13420fa2897dc7.png";
import { ListingHeartButton } from "./ui/ListingHeartButton";
import { ListingPrice } from "./ui/ListingPrice";
import { ListingContextMenuPortal } from "./ui/ListingContextMenu";
import { SellerHoverCard } from "./ui/SellerHoverCard";
import { MapListingCarousel } from "./ui/MapListingCarousel";
import { useLikedListings } from "../contexts/LikedListingsContext";
import profileImage from "figma:asset/091d97745401e72a6c5a29d5f1300cce9c4939f7.png";
import {
  Search, MapPin, Clock, Bookmark, Trash2, MoreHorizontal,
  ChevronLeft, ChevronRight, ChevronDown,
  LayoutGrid, LayoutList, Rows3, List, GalleryVertical,
  Navigation, Navigation2, Check, Plus, Minus, X,
  Zap, Music, Briefcase, Ticket, Gift, Bell, Home,
  AlertTriangle, Flag, SlidersHorizontal, UserCircle2,
  Heart, Loader2, ArrowUpDown, Menu, Globe, Store, Flame,
  MessageCircle, FileText, Pencil, PanelLeft,
  LogOut, Settings, Moon, HelpCircle, User, MessageSquare, LifeBuoy, Bug, ExternalLink,
} from "lucide-react";

// ─── Stubs: kept for dead-code compatibility (hidden with display:none) ──────
/* eslint-disable @typescript-eslint/no-unused-vars */
function _MobileDiscordIcon({ size = 20 }: { size?: number }) { return null; }
function _MobileInstagramIcon({ size = 20 }: { size?: number }) { return null; }
function _MobileTikTokIcon({ size = 20 }: { size?: number }) { return null; }
const MOBILE_SUGGESTED_USERS: {id:string;name:string;avatar:string;subtitle:string;live:boolean}[] = [];
const MOBILE_SUGGESTED_EXTRA = MOBILE_SUGGESTED_USERS;
const MOBILE_FOLLOWING_USERS = MOBILE_SUGGESTED_USERS;
const MOBILE_FOLLOWING_EXTRA = MOBILE_SUGGESTED_USERS;
const MOBILE_SOCIAL_ITEMS: {id:string;label:string;Icon:React.ElementType;url:string}[] = [];
const MOBILE_NAV_ITEMS: readonly {id:string;icon:React.ElementType;label:string;badge?:string}[] = [];
/* eslint-enable @typescript-eslint/no-unused-vars */

// ─── Types ────────────────────────────────────────────────────────────────────
type CategoryFilter = "all" | "electronics" | "free" | "instruments" | "jobs" | "rentals" | "tickets" | "wanted";
type SortOption     = "recent" | "price-low" | "price-high" | "closest";
type LayoutMode     = "grid" | "compact-image" | "single" | "compact-text";

// ─── CompactImageDesc — 3-line truncated description; "show more" opens detail ─
function CompactImageDesc({ desc, onCardClick }: { desc: string; onCardClick: () => void }) {
  if (!desc) return null;
  const CHAR_LIMIT = 110;
  return (
    <div style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)" }} className="mb-1">
      <span
        className="text-zinc-600 dark:text-zinc-400"
        style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
      >
        {desc}
      </span>
      {desc.length > CHAR_LIMIT && (
        <button
          onClick={(e) => { e.stopPropagation(); onCardClick(); }}
          className="text-zinc-900 dark:text-zinc-100 hover:opacity-60 transition-opacity"
          style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", textDecoration: "underline", display: "block", marginTop: "1px" }}
        >
          show more
        </button>
      )}
    </div>
  );
}

// ─── Constants ────────────────────────────────────────────────────────────────
const QUICK_LOCATIONS = [
  { label: "Austin Metro Area", value: "Austin Metro Area"   },
  { label: "East Austin",       value: "East Austin, TX"     },
  { label: "South Congress",    value: "South Congress, TX"  },
  { label: "Downtown Austin",   value: "Downtown Austin, TX" },
  { label: "Cedar Park, TX",    value: "Cedar Park, TX"      },
  { label: "Round Rock, TX",    value: "Round Rock, TX"      },
  { label: "North Loop, TX",    value: "North Loop, TX"      },
];


const ALL_CATEGORIES: { id: CategoryFilter; label: string; icon: React.ReactNode }[] = [
  { id: "all",         label: "For You",     icon: <List size={14} />       },
  { id: "electronics", label: "Electronics", icon: <Zap size={14} />        },
  { id: "instruments", label: "Instruments", icon: <Music size={14} />      },
  { id: "jobs",        label: "Jobs",        icon: <Briefcase size={14} />  },
  { id: "rentals",     label: "Rentals",     icon: <Home size={14} />       },
  { id: "tickets",     label: "Tickets",     icon: <Ticket size={14} />     },
  { id: "wanted",      label: "Wanted",      icon: <Bell size={14} />       },
  { id: "free",        label: "Free",        icon: <Gift size={14} />       },
];

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: "recent",     label: "Most Recent"       },
  { id: "closest",    label: "Closest First"     },
  { id: "price-low",  label: "Price: Low → High" },
  { id: "price-high", label: "Price: High → Low" },
];

const STATUS_DOT: Record<string, string> = {
  online: "#10b981", offline: "#9ca3af", syncing: "#f59e0b",
};

// ─── Subcategory data ─────────────────────────────────────────────────────────
const categorySubcategories: Record<string, { id: string; label: string; displayCats: string[] }[]> = {
  electronics: [
    { id: "cameras",       label: "Camera & Video",    displayCats: ["Cameras","Camera Lenses","Drones","Home Theater"] },
    { id: "computers",     label: "Computers",         displayCats: ["PC Peripherals","Drawing Tablets","Tablets"] },
    { id: "headphones",    label: "Headphones",        displayCats: ["Audio","Speakers","Vinyl & DJ"] },
    { id: "laptops",       label: "Laptops",           displayCats: ["Laptops","Gaming Laptops"] },
    { id: "phones",        label: "Phones",            displayCats: ["Phones","Wearables"] },
    { id: "proaudiovideo", label: "Pro Audio & Video", displayCats: ["Studio Equipment","Mixers","Microphones","PA Systems"] },
    { id: "videogames",    label: "Video Games",       displayCats: ["Gaming","VR/AR"] },
  ],
  instruments: [
    { id: "guitars",   label: "Guitars",       displayCats: ["Electric Guitars","Acoustic Guitars","Classical Guitars","Bass Guitars"] },
    { id: "keyboards", label: "Keyboards",     displayCats: ["Keyboards","Piano","Synthesizers"] },
    { id: "drums",     label: "Drums",         displayCats: ["Drums","Percussion","Drum Machines"] },
    { id: "amps",      label: "Amps & Pedals", displayCats: ["Amplifiers","Guitar Effects"] },
  ],
  jobs: [
    { id: "fulltime", label: "Full-Time", displayCats: ["Full-Time"] },
    { id: "parttime", label: "Part-Time", displayCats: ["Part-Time"] },
    { id: "contract", label: "Contract",  displayCats: ["Contract"] },
    { id: "gigs",     label: "Gigs",      displayCats: ["Gigs"] },
  ],
  tickets: [
    { id: "concerts", label: "Concerts",      displayCats: ["Concerts","Live Music","Festivals"] },
    { id: "sports",   label: "Sports Events", displayCats: ["Sports"] },
    { id: "comedy",   label: "Comedy",        displayCats: ["Comedy"] },
    { id: "theater",  label: "Theater",       displayCats: ["Theater","Opera","Dance"] },
  ],
  free: [
    { id: "freefurn",  label: "Furniture",   displayCats: ["Furniture"] },
    { id: "freeelec",  label: "Electronics", displayCats: ["Electronics"] },
    { id: "freecloth", label: "Clothing",    displayCats: ["Clothing"] },
    { id: "freeother", label: "Other",       displayCats: ["Other"] },
  ],
  wanted: [
    { id: "wantelec",  label: "Electronics", displayCats: ["Electronics"] },
    { id: "wantfurn",  label: "Furniture",   displayCats: ["Furniture"] },
    { id: "wantcloth", label: "Clothing",    displayCats: ["Clothing"] },
    { id: "wantveh",   label: "Vehicles",    displayCats: ["Vehicles"] },
  ],
  rentals: [
    { id: "room",   label: "Room for Rent",     displayCats: ["Room for Rent"] },
    { id: "studio", label: "Studio",            displayCats: ["Studio Apartment"] },
    { id: "onebed", label: "1BR Apartment",     displayCats: ["1BR Apartment"] },
    { id: "twobed", label: "2BR Apartment",     displayCats: ["2BR Apartment"] },
    { id: "house",  label: "House",             displayCats: ["House for Rent"] },
    { id: "adu",    label: "Guest House / ADU", displayCats: ["Guest House / ADU"] },
  ],
};

// ─── Expand cursor ────────────────────────────────────────────────────────────
const EXPAND_CURSOR = (() => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" stroke="#000000a6" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 11 11, zoom-in`;
})();

// ─── SponsoredCard ─────────��────────────────────────────���─────────────────────
function SponsoredCard({ height = 120 }: { height?: number }) {
  return (
    <div className="relative border border-[var(--border)] dark:border-[var(--muted)]"
      style={{ height, flexShrink: 0, borderRadius: "var(--radius)", backgroundColor: "var(--muted)", fontFamily: "var(--font-family-base)" }}>
      <div className="absolute bottom-2.5 right-3">
        <span style={{ fontSize: "var(--text-label)", color: "var(--muted-foreground)", fontFamily: "var(--font-family-base)" }}>Sponsored</span>
      </div>
    </div>
  );
}

function SponsoredCardCompact() {
  return (
    <div className="relative border"
      style={{ minHeight: 100, borderRadius: "var(--radius)", backgroundColor: "var(--muted)", borderColor: "var(--border)", fontFamily: "var(--font-family-base)" }}>
      <div className="absolute bottom-2.5 left-3">
        <span style={{ fontSize: "var(--text-label)", color: "var(--muted-foreground)", fontFamily: "var(--font-family-base)" }}>Sponsored</span>
      </div>
    </div>
  );
}

// ─── ImageCarousel ────────────────────────────────────────────────────────────
function ImageCarousel({ images, onLike, isLiked, cursor: cursorOverride, altPrefix }: {
  images: string[];
  onLike?: (e: React.MouseEvent) => void;
  isLiked?: boolean;
  cursor?: string;
  /** Descriptive prefix for image alt text (e.g. listing title) */
  altPrefix?: string;
}) {
  const [current, setCurrent] = useState(0);
  useEffect(() => { setCurrent(0); }, [images]);
  const total = images.length;
  const prev  = (e: React.MouseEvent) => { e.stopPropagation(); setCurrent(c => Math.max(0, c - 1)); };
  const next  = (e: React.MouseEvent) => { e.stopPropagation(); setCurrent(c => Math.min(total - 1, c + 1)); };
  return (
    <div className="relative overflow-hidden bg-zinc-100 dark:bg-zinc-800 group/carousel"
      style={{ aspectRatio: "4/2.2", cursor: cursorOverride ?? EXPAND_CURSOR }}>
      <div className="flex h-full transition-transform duration-300 ease-out"
        style={{ transform: `translateX(-${current * 100}%)` }}>
        {images.map((img, i) => (
          <img key={i} src={img}
            alt={altPrefix ? (i === 0 ? altPrefix : `${altPrefix} — photo ${i + 1}`) : ""}
            className="w-full h-full object-cover select-none flex-shrink-0" draggable={false} />
        ))}
      </div>
      {current > 0 && (
        <button onClick={prev}
          aria-label="Previous photo"
          className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 flex items-center justify-center text-white opacity-0 group-hover/carousel:opacity-100 transition-opacity z-10"
          style={{ width: 40, height: 40 }}>
          <ChevronLeft size={20} strokeWidth={2.5} aria-hidden="true" />
        </button>
      )}
      {current < total - 1 && (
        <button onClick={next}
          aria-label="Next photo"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 flex items-center justify-center text-white opacity-0 group-hover/carousel:opacity-100 transition-opacity z-10"
          style={{ width: 40, height: 40 }}>
          <ChevronRight size={20} strokeWidth={2.5} aria-hidden="true" />
        </button>
      )}
      {onLike && (
        <button onClick={onLike}
          aria-label={isLiked ? "Unlike listing" : "Save listing"}
          className={`absolute top-3 right-3 flex items-center justify-center z-10 transition-opacity ${isLiked ? "opacity-100" : "opacity-0 group-hover/carousel:opacity-100"}`}>
          <Heart size={22} strokeWidth={2}
            className={`drop-shadow-[0_1px_3px_#00000099] transition-all duration-150 ${isLiked ? "fill-red-500 text-red-500" : "text-white"}`} aria-hidden="true" />
        </button>
      )}
      {total > 1 && (
        <div className="absolute left-0 right-0 flex justify-center gap-1.5 z-20 pointer-events-auto" style={{ bottom: "12px" }}>
          {images.map((_, i) => (
            <button key={i} onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
              aria-label={`View photo ${i + 1}${i === current ? " (current)" : ""}`}
              className="rounded-full transition-all duration-200 focus:outline-none flex-shrink-0"
              style={{ width: i === current ? 20 : 6, height: 6, background: i === current ? "#fffffff2" : "#ffffff4d" }} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── ListingCard2 ─────────────────────────────────────────────────────────────
interface Card2Props {
  item:           ListingItem;
  isHovered:      boolean;
  onHover:        (id: string | null) => void;
  onSelect:       () => void;
  onLike:         () => void;
  onBookmark:     () => void;
  isLiked:        boolean;
  isBookmarked:   boolean;
  onOpenDM?:      (...a: any[]) => void;
  followedUsers:  Set<string>;
  onFollowToggle: (u: string) => void;
  onMenuOpen:     (item: ListingItem, e: React.MouseEvent) => void;
  onDelete?:      (e: React.MouseEvent) => void;
  showDelete?:    boolean;
  layoutMode?:    "grid" | "single";
}

function ListingCard2({
  item, isHovered, onHover, onSelect, onLike, onBookmark,
  isLiked, isBookmarked, onOpenDM, followedUsers, onFollowToggle,
  onMenuOpen, onDelete, showDelete, layoutMode = "single",
}: Card2Props) {
  const dotColor    = item.status ? STATUS_DOT[item.status] ?? null : null;
  const discountPct = item.originalPrice ? Math.round((1 - item.price / item.originalPrice) * 100) : null;

  return (
    <div
      onMouseEnter={() => onHover(item.id)}
      onMouseLeave={() => onHover(null)}
      onClick={onSelect}
      className={`bg-white dark:bg-zinc-900 overflow-hidden border border-zinc-200 dark:border-zinc-900 transition-[border-color,box-shadow,transform] duration-200 cursor-pointer hover:-translate-y-0.5 ${isHovered ? "shadow-[0_2px_3px_-1px_#0000000d,0_1px_2px_-1px_#0000000d] border-zinc-300 dark:border-zinc-700" : "shadow-[0_1px_3px_#0000000f]"}`}
      style={{ borderRadius: "var(--radius)" }}
    >
      {item.images.length > 0 && (
        <div className="relative group/heartable">
          <ImageCarousel
            images={item.images}
            onLike={(e) => { e.stopPropagation(); onLike(); }}
            isLiked={isLiked}
            cursor="pointer"
            altPrefix={item.title}
          />
          {discountPct && (
            <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded z-10">
              {discountPct}% OFF
            </div>
          )}
        </div>
      )}

      <div style={{ paddingLeft: "var(--card-padding,12px)", paddingRight: "var(--card-padding,12px)", paddingTop: 10, marginBottom: 4 }}>
        <ListingPrice price={item.price} originalPrice={item.originalPrice} />
      </div>

      <div style={{ paddingLeft: "var(--card-padding,12px)", paddingRight: "var(--card-padding,12px)", marginBottom: 6 }}>
        <p className="text-zinc-900 dark:text-white"
          style={{
            fontSize: layoutMode === "grid" ? "var(--text-body2)" : "var(--text-body1)",
            fontWeight: "var(--font-weight-bold)",
            fontFamily: "var(--font-family-base)",
            lineHeight: "1.4",
            display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>
          {item.title}
        </p>
      </div>

      <div style={{ paddingLeft: "var(--card-padding,12px)", paddingRight: "var(--card-padding,12px)", paddingBottom: 6 }}>
        <p className="text-zinc-500 dark:text-zinc-400"
          style={{
            fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", lineHeight: "1.5",
            display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>
          {item.description}
        </p>
      </div>

      <div className="flex items-center gap-1"
        style={{ paddingLeft: "var(--card-padding,12px)", paddingRight: "var(--card-padding,12px)", paddingBottom: 10, paddingTop: 2, color: "var(--text-muted)" }}>
        <Clock size={10} className="flex-shrink-0" aria-hidden="true" />
        <span style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)" }}>Listed {item.timeAgo}</span>
      </div>

      <div className="border-t border-zinc-100 dark:border-zinc-800" />

      <div className="flex items-center gap-2" style={{ padding: "8px 8px 8px 12px" }}>
        <SellerHoverCard item={item} followedUsers={followedUsers} onFollowToggle={onFollowToggle} onOpenDM={onOpenDM}>
          <div className="relative flex-shrink-0">
            <img src={item.avatarUrl} alt={item.displayName}
              onClick={(e) => { e.stopPropagation(); onOpenDM?.(item.username, item.displayName, item.avatarUrl, item.status === "online", item.title); }}
              className="w-10 h-10 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity" />
            {dotColor && <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-zinc-900" style={{ backgroundColor: dotColor }} />}
          </div>
        </SellerHoverCard>
        <div className="flex-1 min-w-0">
          <SellerHoverCard item={item} followedUsers={followedUsers} onFollowToggle={onFollowToggle} onOpenDM={onOpenDM}>
            <p onClick={(e) => { e.stopPropagation(); onOpenDM?.(item.username, item.displayName, item.avatarUrl, item.status === "online", item.title); }}
              className="body3 text-zinc-700 dark:text-zinc-200 truncate cursor-pointer hover:underline"
              style={{ fontWeight: "var(--font-weight-medium)" }}>
              {item.displayName}
            </p>
          </SellerHoverCard>
          <p className="flex items-center gap-0.5 truncate"
            style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", color: "var(--text-muted)" }}>
            <MapPin size={10} className="flex-shrink-0" aria-hidden="true" />
            {placeLabel(item.lat, item.lng) ?? (item.hideAddress ? getPrivacyLocation(item.id) : item.location.split(",")[0])}
          </p>
        </div>
        <div className="flex items-center gap-0.5 flex-shrink-0">
          <button onClick={(e) => { e.stopPropagation(); onMenuOpen(item, e); }}
            aria-label={`More options for ${item.title}`}
            className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
            <MoreHorizontal size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Toast ──────────��─────────────────────────────────────────────────────────
function Toast({ msg, type = "success", onDone }: { msg: string; type?: "success"|"warn"|"danger"; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t); }, [msg]);
  const bg = type === "danger" ? "bg-red-600" : type === "warn" ? "bg-amber-500" : "bg-zinc-900 dark:bg-zinc-100";
  const tx = type === "success" ? "text-white dark:text-zinc-900" : "text-white";
  return createPortal(
    <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-[9999] ${bg} ${tx} px-5 py-3 rounded-full shadow-2xl flex items-center gap-2.5 pointer-events-none`}
      style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}>
      {type === "success" && <Check size={14} className="flex-shrink-0" />}
      {type === "warn"    && <Flag size={14} className="flex-shrink-0" />}
      {type === "danger"  && <AlertTriangle size={14} className="flex-shrink-0" />}
      {msg}
    </div>,
    document.body
  );
}


// ─── Bottom-sheet snap constants ─────────────────────────────────────────────
// The top snap is 16 px from the container top (= 16 px below the search pill).
// The fraction is computed dynamically once we know the container height.
const SHEET_TOP_PX         = 12;    // px from container top for the fully-expanded snap
const SHEET_DEFAULT_FRAC   = 0.70;  // default / collapsed snap (map fills top 70%)

// ─── Desktop listings column resize constants ─────────────────────────────────
const LISTINGS_DEFAULT_W   = 750;   // px — default column width
const LISTINGS_MIN_W       = 320;   // px — narrowest the column can be dragged
const LISTINGS_MAX_W       = 1100;  // px — widest the column can be dragged
// Height of the fixed mobile bottom-nav bar so the sheet never slides under it
const MOBILE_NAV_H = 57;
// Height of mobile header: 52px nav row + 16px top pad + 44px pill + 8px bottom pad
const MOBILE_HEADER_H = 120;
// Height of just the nav row (used to anchor the search overlay below the nav bar)
const MOBILE_NAV_ROW_H = 52;

// ─── User's current location (mirrors MapView's CURRENT_LOCATION) ─────────────
const USER_LOCATION = { lat: 30.2672, lng: -97.7381 };



function snapSheetFracDynamic(frac: number, snaps: readonly number[]): number {
  let closest = snaps[0];
  let minDist = Infinity;
  for (const s of snaps) {
    const d = Math.abs(s - frac);
    if (d < minDist) { minDist = d; closest = s; }
  }
  return closest;
}

// ─── Props ────────────────────────────────────────────────────────────────────
export interface ListingsScrollPanelProps {
  /** Ordered listing IDs to display (e.g. SAVED_IDS or RECENT_IDS). */
  ids: string[];
  /** Title shown in the panel header (e.g. "Saved" or "Recents"). */
  viewTitle: string;
  onOpenDM?: (username: string, displayName: string, avatar: string, isLive: boolean, listingTitle?: string, listingContext?: { itemId: string; price: number; imageUrl: string }, initialMessage?: string) => void;
  onRepost?: (item: ListingItem) => void;
  darkMode?: boolean;
  /** Increments each time a nav item is tapped — triggers a full state reset. */
  navResetKey?: number;
  /** Explore v2: render the Mapbox GL map instead of the Leaflet map. */
  mapEngine?: "leaflet" | "mapbox";
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function ListingsScrollPanel({ ids, viewTitle, onOpenDM, onRepost, darkMode = false, navResetKey = 0, mapEngine = "leaflet" }: ListingsScrollPanelProps) {
  const MapComponent = (mapEngine === "mapbox" ? MapboxMapView : MapView) as typeof MapView;
  const { isLiked: isLikedCtx, toggleLike } = useLikedListings();
  const { darkMode: appDarkMode, setDarkMode } = useAppContext();
  const { toggle: toggleMobileMenu } = useMobileSidebar();
  const navigate = useNavigate();
  const location = useLocation();

  // ── Core state ─────────────────────────────────────────────────────────────
  const [deletedIds,       setDeletedIds      ] = useState<Set<string>>(new Set());
  const [searchQuery,      setSearchQuery     ] = useState("");
  const [searchFocused,    setSearchFocused   ] = useState(false);
  const [locationFocused,  setLocationFocused ] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("all");
  // Shop by Neighborhood (prototype): selected Listyo Area / neighborhood ids
  const [selectedPlaceIds, setSelectedPlaceIds] = useState<string[]>([]);
  const [selectedSort,     setSelectedSort    ] = useState<SortOption>("recent");
  const [layoutMode,       setLayoutMode      ] = useState<LayoutMode>(() => (localStorage.getItem("savedView_layoutMode") as LayoutMode) ?? "grid");
  const [selectedLocation, setSelectedLocation] = useState("Austin Metro Area");

  const [searchRadiusMiles,   setSearchRadiusMiles  ] = useState(15);
  const [radiusDropdownOpen,  setRadiusDropdownOpen ] = useState(false);
  const [showLocationPanel,   setShowLocationPanel  ] = useState(false);
  const [sortOpen,            setSortOpen           ] = useState(false);
  const [searchLocOpen,       setSearchLocOpen      ] = useState(false);
  const [layoutDropdownOpen,  setLayoutDropdownOpen ] = useState(false);
  const [customLocationInput, setCustomLocationInput] = useState("");
  // "Search as map moves" — unchecked=auto-refresh on map move; checked=manual "Redo search" mode
  const [searchAsMapMoves,    setSearchAsMapMoves   ] = useState(false);
  const [mapBoundsFilter,     setMapBoundsFilter    ] = useState<{ north: number; south: number; east: number; west: number } | null>(null);
  // Pending bounds captured while in manual mode — applied only when user clicks "Redo search"
  const pendingBoundsRef = useRef<{ north: number; south: number; east: number; west: number } | null>(null);
  
  // Memoized callback to prevent infinite loop in MapBoundsEmitter
  const handleMapBoundsChange = useCallback((bounds: { north: number; south: number; east: number; west: number }) => {
    setMapBoundsFilter(bounds);
  }, []);
  
  const [hoveredPill,         setHoveredPill        ] = useState<string | null>(null);

  // ── Subcategory menu state ─────────────────────────────────────────────────
  const [activeSubMenu, setActiveSubMenu] = useState<string | null>(null);
  const [subFilters,    setSubFilters   ] = useState<Record<string, Set<string>>>({});
  const catPillRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const subMenuRef  = useRef<HTMLDivElement | null>(null);
  const subHideRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [subMenuPos, setSubMenuPos] = useState({ top: 0, left: 0 });

  const startSubHide  = () => { if (subHideRef.current) clearTimeout(subHideRef.current); subHideRef.current = setTimeout(() => setActiveSubMenu(null), 500); };
  const cancelSubHide = () => { if (subHideRef.current) { clearTimeout(subHideRef.current); subHideRef.current = null; } };

  const toggleSubFilter = (catId: string, subId: string) => {
    setSelectedCategory(catId as CategoryFilter);
    setSubFilters(prev => {
      const s = new Set(prev[catId] ?? []);
      s.has(subId) ? s.delete(subId) : s.add(subId);
      return { ...prev, [catId]: s };
    });
  };

  const openSubMenu = (catId: string) => {
    const el = catPillRefs.current[catId];
    if (el) { const r = el.getBoundingClientRect(); setSubMenuPos({ top: r.bottom + 6, left: r.left }); }
    setActiveSubMenu(prev => prev === catId ? null : catId);
  };

  // ── Infinite scroll state ──────────────────────────────────────────────────
  const [visibleCount,  setVisibleCount ] = useState(INITIAL_COUNT);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // ── Scroll position for sticky behavior ───────────────────────────────────
  const headerRef = useRef<HTMLDivElement>(null);

  // ── Dead-code stubs — old embedded sidebar state, now managed by MobileSidebar.tsx ──
  const [mobileMenuOpen,      setMobileMenuOpen     ] = useState(false);
  const [mobileAccountOpen,   setMobileAccountOpen  ] = useState(false);
  const [mobileHelpOpen,      setMobileHelpOpen     ] = useState(false);
  const [mobileEllipsisOpen,  setMobileEllipsisOpen ] = useState(false);
  const [mobileEllipsisPos,   setMobileEllipsisPos  ] = useState<{top:number;left:number}|null>(null);
  const mobileEllipsisBtnRef    = useRef<HTMLButtonElement>(null);
  const mobileEllipsisPopoverRef= useRef<HTMLDivElement>(null);
  const [mobileNavSectionOpen,  setMobileNavSectionOpen ] = useState(true);
  const [mobileSuggestedOpen,   setMobileSuggestedOpen  ] = useState(false);
  const [mobileFollowingOpen,   setMobileFollowingOpen  ] = useState(false);
  const [mobileSuggestedExp,    setMobileSuggestedExp   ] = useState(false);
  const [mobileFollowingExp,    setMobileFollowingExp   ] = useState(false);
  const [mobileFollowUsOpen,    setMobileFollowUsOpen   ] = useState(false);
  const [accountMenuPos,        setAccountMenuPos       ] = useState<{top:number;left:number}|null>(null);
  const accountMenuBtnRef    = useRef<HTMLButtonElement>(null);
  const accountMenuPopoverRef= useRef<HTMLDivElement>(null);
  const mobileActiveNav = location.pathname.replace(/^\//, "") || "home";
  void [mobileMenuOpen, setMobileMenuOpen, mobileAccountOpen, setMobileAccountOpen,
        mobileHelpOpen, setMobileHelpOpen, mobileEllipsisOpen, setMobileEllipsisOpen,
        mobileEllipsisPos, setMobileEllipsisPos, mobileEllipsisBtnRef, mobileEllipsisPopoverRef,
        mobileNavSectionOpen, setMobileNavSectionOpen, mobileSuggestedOpen, setMobileSuggestedOpen,
        mobileFollowingOpen, setMobileFollowingOpen, mobileSuggestedExp, setMobileSuggestedExp,
        mobileFollowingExp, setMobileFollowingExp, mobileFollowUsOpen, setMobileFollowUsOpen,
        accountMenuPos, setAccountMenuPos, accountMenuBtnRef, accountMenuPopoverRef, mobileActiveNav];

  // ── Bottom sheet (mobile) ─────────────────────────────────────────────────
  const [sheetFrac,       setSheetFrac      ] = useState(SHEET_DEFAULT_FRAC);
  const [isDraggingSheet, setIsDraggingSheet] = useState(false);
  const [containerHeight, setContainerHeight] = useState(700);
  const isDraggingSheetRef   = useRef(false);
  const dragStartClientY     = useRef(0);
  const dragStartSheetFrac   = useRef(SHEET_DEFAULT_FRAC);
  const containerRef         = useRef<HTMLDivElement>(null);

  // ── Desktop listings column resize ──────────────────────��─────────────────
  const [listingsWidth,      setListingsWidth    ] = useState(LISTINGS_DEFAULT_W);
  const [isDraggingResize,   setIsDraggingResize ] = useState(false);
  const isDraggingResizeRef  = useRef(false);
  const dragStartClientX     = useRef(0);
  const dragStartListingsW   = useRef(LISTINGS_DEFAULT_W);

  // Dynamic snap fractions — top snap is always SHEET_TOP_PX from container top
  const topSnapFrac  = SHEET_TOP_PX / Math.max(containerHeight, 1);
  // Sheet is "at top" when within 1.5% of the top snap
  const isSheetAtTop = sheetFrac <= topSnapFrac + 0.015;

  // ── Nav reset — fires whenever the user taps any nav item ─────────────────
  // Resets all ephemeral search/filter/overlay state back to defaults so the
  // view feels fresh, identical to visiting it for the first time.
  useEffect(() => {
    if (navResetKey === 0) return; // skip the initial mount
    setSearchFocused(false);
    setLocationFocused(false);
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedPlaceIds([]);
    setSubFilters({});
    setActiveSubMenu(null);
    setSortOpen(false);

    setLayoutDropdownOpen(false);
    setSearchLocOpen(false);
    setShowLocationPanel(false);
    setRadiusDropdownOpen(false);
    setCustomLocationInput("");
    setVisibleCount(INITIAL_COUNT);
    setSheetFrac(SHEET_DEFAULT_FRAC); // reset to default (not top) on nav tap
    // Scroll the listings container back to top
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [navResetKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Snap to top tracking ───────────────────────────────────────────────────
  const lastScrollPos = useRef(0);
  const lastScrollTime = useRef(Date.now());
  const scrollVelocity = useRef(0);

  // ── Selection + UI state ───────────────────────────────────────────────────
  const [hoveredId,         setHoveredId        ] = useState<string | null>(null);
  const [selectedPinId,     setSelectedPinId    ] = useState<string | null>(null);
  const [carouselOpen,      setCarouselOpen     ] = useState(false);
  const [carouselActiveId,  setCarouselActiveId ] = useState<string | null>(null);
  const [selectedListing,   setSelectedListing  ] = useState<ListingItem | null>(null);
  const [bookmarkedItems, setBookmarkedItems ] = useState<Set<string>>(new Set());
  const [followedUsers,   setFollowedUsers  ] = useState<Set<string>>(new Set());
  const [openMenuItem,    setOpenMenuItem   ] = useState<ListingItem | null>(null);
  const [menuPos,         setMenuPos        ] = useState({ top: 0, left: 0 });
  const [toastState,      setToastState     ] = useState<{ msg: string; type: "success"|"warn"|"danger" } | null>(null);
  /** Active route for Get Directions — drawn on the map from user location to listing. */
  const [routeLine,       setRouteLine      ] = useState<{ from: [number, number]; to: [number, number] } | null>(null);

  // ── Pills scroll ───────────────────────────────────────────────────────────
  const [canScrollLeft,  setCanScrollLeft ] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const pillsRef = useRef<HTMLDivElement>(null);

  // ── Sort dropdown ──────────────────────────────────────────────────────────
  const [sortPos, setSortPos] = useState({ top: 0, left: 0 });
  const sortBtnRef  = useRef<HTMLButtonElement | null>(null);
  const sortDropRef = useRef<HTMLDivElement>(null);

  // ── Map zoom ───────────────────────────────────────────────────────────────
  type ZoomControls = { zoomIn: () => void; zoomOut: () => void; resetView: () => void };
  const zoomRef = useRef<ZoomControls | null>(null);

  // ── Scroll pills so the active category pill is at the far left ────────────
  const scrollToSelectedPill = useCallback((catId: string) => {
    const el = pillsRef.current;
    if (!el) return;
    if (catId === "all") {
      el.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    const pillEl = catPillRefs.current[catId];
    if (!pillEl) {
      el.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    const pillLeft = pillEl.offsetLeft;
    el.scrollTo({ left: Math.max(0, pillLeft - 8), behavior: "smooth" });
  }, []);

  // ── Outside-click refs ─────────────────────────────────────────────────────

  const searchLocRef    = useRef<HTMLDivElement>(null);
  const locBtnRef       = useRef<HTMLButtonElement>(null);
  const [locDropLeft,   setLocDropLeft] = useState<number>(0);
  const [locDropTop,    setLocDropTop]  = useState<number>(0);
  const layoutDropRef   = useRef<HTMLDivElement>(null);
  const layoutButtonRef = useRef<HTMLButtonElement>(null);
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);

  // ── Responsive ────────────────────────────────────────────────────────────
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1280);
  useEffect(() => {
    const h = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  const isSmall = windowWidth < 1024;

  // ── Measure container height for dynamic top snap ──────���──────────────────
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setContainerHeight(entry.contentRect.height || el.offsetHeight);
    });
    ro.observe(el);
    setContainerHeight(el.offsetHeight);
    return () => ro.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Reset filters when ids change (view switched) ─────────────────────────
  useEffect(() => {
    setDeletedIds(new Set());
    setSelectedListing(null);
    setSelectedPinId(null);
    setCarouselOpen(false);
    setCarouselActiveId(null);
    setSearchQuery("");
    setSelectedCategory("all");
    setSubFilters({});
    setActiveSubMenu(null);
    setVisibleCount(INITIAL_COUNT);
  }, [ids]);

  // ── Reset visible count on filter / layout change ─────────────────────────
  useEffect(() => {
    setVisibleCount(INITIAL_COUNT);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [searchQuery, selectedCategory, selectedSort, layoutMode, subFilters]);

  // ── Sync pin ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (selectedListing) setSelectedPinId(selectedListing.id);
  }, [selectedListing]);

  // ── Outside-click: dropdowns ───────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const t = e.target as Node;

      if (searchLocOpen && searchLocRef.current    && !searchLocRef.current.contains(t))    setSearchLocOpen(false);
      if (layoutDropdownOpen && layoutDropRef.current && !layoutDropRef.current.contains(t)) setLayoutDropdownOpen(false);
      if (sortOpen      && sortDropRef.current     && !sortDropRef.current.contains(t)
        && sortBtnRef.current && !sortBtnRef.current.contains(t)) setSortOpen(false);
      if (radiusDropdownOpen) setRadiusDropdownOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [sortOpen, searchLocOpen, layoutDropdownOpen, radiusDropdownOpen]);

  // ── Align location dropdown with the location button (fixed coords) ────────
  useEffect(() => {
    if (searchLocOpen && locBtnRef.current) {
      const btnRect = locBtnRef.current.getBoundingClientRect();
      setLocDropLeft(btnRect.left);
      setLocDropTop(btnRect.bottom + 4);
    }
  }, [searchLocOpen]);

  // ── Layout dropdown inactivity timer ───────────────────────────────────────
  useEffect(() => {
    if (!layoutDropdownOpen) {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
      return;
    }

    const resetTimer = () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      inactivityTimerRef.current = setTimeout(() => {
        setLayoutDropdownOpen(false);
      }, 500);
    };

    resetTimer();

    const handleActivity = () => resetTimer();
    const dropdownEl = layoutDropRef.current;
    if (dropdownEl) {
      dropdownEl.addEventListener("mousemove", handleActivity);
      dropdownEl.addEventListener("click", handleActivity);
    }

    return () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      if (dropdownEl) {
        dropdownEl.removeEventListener("mousemove", handleActivity);
        dropdownEl.removeEventListener("click", handleActivity);
      }
    };
  }, [layoutDropdownOpen]);

  // ── Outside-click: submenu ────────────────────────────────────────────────
  useEffect(() => {
    if (!activeSubMenu) return;
    const handler = (e: MouseEvent) => {
      const t = e.target as Node;
      const insidePill = catPillRefs.current[activeSubMenu]?.contains(t) ?? false;
      const insideMenu = subMenuRef.current?.contains(t) ?? false;
      if (!insidePill && !insideMenu) setActiveSubMenu(null);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [activeSubMenu]);

  // ── Pills scroll tracking ─────────────────────────────────────────────────
  const updatePillScroll = useCallback(() => {
    const el = pillsRef.current;
    if (!el) return;
    // Threshold of 4px — show chevron as soon as any meaningful scroll has
    // happened. Keeping it small prevents the layout-shift / mis-positioning
    // bug where dynamic paddingLeft would cause "For You" to appear off-screen.
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
  }, []);

  useEffect(() => {
    const el = pillsRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updatePillScroll);
    el.scrollLeft = 0;
    ro.observe(el);
    el.addEventListener("scroll", updatePillScroll);
    updatePillScroll();
    return () => { ro.disconnect(); el.removeEventListener("scroll", updatePillScroll); };
  }, [updatePillScroll]);

  // ── Snap to top on fast upward scroll (mobile) ─────────────────────────���──
  useEffect(() => {
    if (!isSmall) return;
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => {
      const now = Date.now();
      const currentPos = el.scrollTop;
      const timeDelta = now - lastScrollTime.current;
      
      if (timeDelta > 0) {
        const posDelta = currentPos - lastScrollPos.current;
        scrollVelocity.current = posDelta / timeDelta;
      }
      
      lastScrollPos.current = currentPos;
      lastScrollTime.current = now;
    };

    const handleTouchEnd = () => {
      // If scrolling up fast (negative velocity, threshold: -1.5 pixels/ms)
      if (scrollVelocity.current < -1.5) {
        el.scrollTo({ top: 0, behavior: "smooth" });
      }
      scrollVelocity.current = 0;
    };

    el.addEventListener("scroll", handleScroll);
    el.addEventListener("touchend", handleTouchEnd);
    
    return () => {
      el.removeEventListener("scroll", handleScroll);
      el.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isSmall]);

  // ── Data ─────────────────────────────────────────────���────────────────────
  const parseDistance = (d: string) => parseFloat(d.replace(/[^\d.]/g, "")) || 999;
  const parseTimeAgo  = (d: string) => {
    const h = d.match(/(\d+)h/i), days = d.match(/(\d+)d/i);
    if (h)    return Date.now() - parseInt(h[1]) * 3600000;
    if (days) return Date.now() - parseInt(days[1]) * 86400000;
    return Date.now();
  };

  // baseItems: resolve the ordered IDs into listing objects — no mode branching
  const baseItems = useMemo(() =>
    ids.map(id => ALL_LISTINGS.find(l => l.id === id)).filter(Boolean) as ListingItem[],
    [ids]
  );

  const filteredItems = useMemo(() => {
    let items = baseItems.filter(i => !deletedIds.has(i.id));

    // ── Map bounds filter (when "Search as map moves" is enabled) ──────────────
    if (mapBoundsFilter) {
      const { north, south, east, west } = mapBoundsFilter;
      items = items.filter(i => i.lat <= north && i.lat >= south && i.lng <= east && i.lng >= west);
    }

    // ── Shop by Neighborhood: keep listings inside any selected shape (true point) ──
    if (selectedPlaceIds.length) {
      items = items.filter(i => matchesSelectedPlaces(i.lat, i.lng, selectedPlaceIds));
    }

    if (selectedCategory !== "all") {
      items = items.filter(i => i.category === selectedCategory);
      const catSubs   = categorySubcategories[selectedCategory];
      const catSubSet = subFilters[selectedCategory];
      if (catSubs && catSubSet && catSubSet.size > 0) {
        const allowed = new Set<string>();
        catSubs.forEach(sub => { if (catSubSet.has(sub.id)) sub.displayCats.forEach(c => allowed.add(c)); });
        if (allowed.size > 0) items = items.filter(i => allowed.has(i.displayCategory));
      }
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(i => i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q));
    }
    return [...items].sort((a, b) => {
      switch (selectedSort) {
        case "price-low":  return a.price - b.price;
        case "price-high": return b.price - a.price;
        case "closest":    return parseDistance(a.distance) - parseDistance(b.distance);
        default:           return parseTimeAgo(b.timeAgo) - parseTimeAgo(a.timeAgo);
      }
    });
  }, [baseItems, deletedIds, mapBoundsFilter, selectedCategory, subFilters, searchQuery, selectedSort, selectedPlaceIds]);

  // Counts shown in the neighborhood picker — respect category + search, ignore the place filter itself.
  const placeCountBase = useMemo(() => {
    let items = baseItems.filter(i => !deletedIds.has(i.id));
    if (selectedCategory !== "all") items = items.filter(i => i.category === selectedCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(i => i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q));
    }
    return items;
  }, [baseItems, deletedIds, selectedCategory, searchQuery]);
  const countForPlace = useCallback(
    (placeId: string) => placeCountBase.filter(i => matchesSelectedPlaces(i.lat, i.lng, [placeId])).length,
    [placeCountBase]
  );

  const displayedItems = filteredItems.slice(0, visibleCount);
  const hasMore        = visibleCount < filteredItems.length;

  // ── Accessible result-count announcement ──────────────────────────────────
  // Fires into the aria-live region whenever the filtered set changes so screen
  // readers announce the new count without moving focus away from the search bar.
  const [ariaAnnouncement, setAriaAnnouncement] = useState("");
  useEffect(() => {
    const count    = filteredItems.length;
    const catLabel =
      selectedCategory === "all"
        ? "listings"
        : `${ALL_CATEGORIES.find(c => c.id === selectedCategory)?.label ?? selectedCategory} listings`;
    const query = searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : "";
    setAriaAnnouncement(`${count} ${catLabel}${query} found`);
  }, [filteredItems.length, selectedCategory, searchQuery]); // eslint-disable-line react-hooks/exhaustive-deps

  // Map pins — all non-deleted listings, always vivid red (no radius filtering).
  const listingPins = useMemo(() =>
    baseItems
      .filter(i => !deletedIds.has(i.id))
      .map(i => ({
        id: i.id,
        lat: i.lat,
        lng: i.lng,
        price: i.price,
        inRadius: true,
        hideAddress: i.hideAddress,
      })),
    [baseItems, deletedIds]
  );

  // ── Infinite scroll ────────────────────────────────────────────────────────
  // ── Infinite scroll via scroll-position check on the scrollRef container ──
  // IntersectionObserver (root: viewport) doesn't work here because scrollRef
  // is an overflow column — its children never change viewport intersection.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handleScroll = () => {
      if (!hasMore || isLoadingMore) return;
      const { scrollTop, scrollHeight, clientHeight } = el;
      if (scrollHeight - scrollTop - clientHeight < 300) {
        setIsLoadingMore(true);
        setTimeout(() => {
          setVisibleCount(c => c + BATCH_SIZE);
          setIsLoadingMore(false);
        }, 400);
      }
    };
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [hasMore, isLoadingMore]);



  // ── Handlers ───────────────────────────────────────────────────────────────
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleHover = useCallback((id: string | null) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setHoveredId(id), 40);
  }, []);

  const handleDelete  = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedListing?.id === id) { setSelectedListing(null); setSelectedPinId(null); }
    setDeletedIds(prev => new Set([...prev, id]));
  };
  const handleCardClick   = (item: ListingItem) => {
    setSelectedListing(item);
    setSelectedPinId(item.id);
    setCarouselOpen(false);
    setCarouselActiveId(null);
    setRouteLine(null); // clear any plotted directions when a new listing is selected
  };
  const handleCloseDetail = () => {
    setSelectedListing(null);
    setSelectedPinId(null);
    setRouteLine(null); // clear route line and restore all radius circles
    // Carousel stays closed when detail is dismissed
  };
  const toggleBookmark    = (id: string)         => setBookmarkedItems(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleFollow      = (u: string)          => setFollowedUsers(prev => { const n = new Set(prev); n.has(u) ? n.delete(u) : n.add(u); return n; });
  const handleMenuOpen    = (item: ListingItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setOpenMenuItem(item);
    setMenuPos({ top: r.top - 6, left: r.right + 8 });
  };
  const handleToast = (msg: string, type: "success"|"warn"|"danger" = "success") => setToastState({ msg, type });

  // ── Get Directions: compute route from current location to listing ──────────
  // User location (blue dot on map). Keep in sync with CURRENT_LOCATION in MapView.
  const USER_LAT = 30.2672, USER_LNG = -97.7381;
  const PRIVACY_RADIUS_M = 805; // half mile — matches MapView

  const handleGetDirections = (item: ListingItem) => {
    const from: [number, number] = [USER_LAT, USER_LNG];
    let to: [number, number];
    if (item.hideAddress) {
      // Route ends at the edge of the privacy circle, on the side facing the user
      const R = 6371000; // Earth radius in metres
      const dlat = USER_LAT - item.lat;
      const dlng = (USER_LNG - item.lng) * Math.cos(item.lat * Math.PI / 180);
      const bearing = Math.atan2(dlng, dlat); // bearing from listing to user
      const edgeLat = item.lat + (PRIVACY_RADIUS_M / R) * Math.cos(bearing) * (180 / Math.PI);
      const edgeLng = item.lng + (PRIVACY_RADIUS_M / R) * Math.sin(bearing) * (180 / Math.PI) / Math.cos(item.lat * Math.PI / 180);
      to = [edgeLat, edgeLng];
    } else {
      to = [item.lat, item.lng];
    }
    setRouteLine({ from, to });
  };

  // ── Shared card props factory ──────────────────────────────────────────────
  const cp = (item: ListingItem) => ({
    item,
    isHovered:      hoveredId === item.id || selectedPinId === item.id,
    onHover:        handleHover,
    onSelect:       () => handleCardClick(item),
    onDelete:       (e: React.MouseEvent) => handleDelete(item.id, e),
    onOpenDM,
    onLike:         () => toggleLike(item.id),
    onBookmark:     () => toggleBookmark(item.id),
    onMenuOpen:     handleMenuOpen,
    isLiked:        isLikedCtx(item.id),
    isBookmarked:   bookmarkedItems.has(item.id),
    followedUsers,
    onFollowToggle: toggleFollow,
    showDelete:     true,
  });

  // ── Bottom-sheet drag handlers ────────────────────────────────────────────
  const handleSheetPointerDown = useCallback((e: React.PointerEvent) => {
    isDraggingSheetRef.current = true;
    setIsDraggingSheet(true);
    dragStartClientY.current   = e.clientY;
    dragStartSheetFrac.current = sheetFrac;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, [sheetFrac]);

  const handleSheetPointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDraggingSheetRef.current) return;
    const h = containerRef.current?.offsetHeight ?? 700;
    const topFrac = SHEET_TOP_PX / Math.max(h, 1);
    const delta = (e.clientY - dragStartClientY.current) / h;
    const next  = Math.max(
      topFrac - 0.04,
      Math.min(SHEET_DEFAULT_FRAC + 0.04, dragStartSheetFrac.current + delta),
    );
    setSheetFrac(next);
  }, []);

  const handleSheetPointerUp = useCallback(() => {
    if (!isDraggingSheetRef.current) return;
    isDraggingSheetRef.current = false;
    setIsDraggingSheet(false);
    setSheetFrac(prev => {
      const h = containerRef.current?.offsetHeight ?? 700;
      const topFrac = SHEET_TOP_PX / Math.max(h, 1);
      return snapSheetFracDynamic(prev, [topFrac, SHEET_DEFAULT_FRAC]);
    });
  }, []);

  // ── Mouse-wheel handler for the bottom sheet ──────────────────────────────
  // Always takes full control of scrolling so the Leaflet map never zooms and
  // listings always respond to the wheel regardless of where the pointer is:
  // • NOT at top snap → snap to top AND immediately scroll listings by deltaY.
  // • At top snap, scroll up at top of list → collapse back to default snap.
  // • At top snap otherwise → scroll listings directly.
  const handleSheetWheel = useCallback((e: React.WheelEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const h = containerRef.current?.offsetHeight ?? 700;
    const topFrac = SHEET_TOP_PX / Math.max(h, 1);
    const atTop = sheetFrac <= topFrac + 0.015;

    if (!atTop) {
      // Expand to top snap and forward the delta so the first scroll also scrolls
      setSheetFrac(topFrac);
      if (scrollRef.current) scrollRef.current.scrollTop += e.deltaY;
    } else {
      const el = scrollRef.current;
      if (el) {
        if (e.deltaY < 0 && el.scrollTop <= 0) {
          // Scrolling up while already at the top of the list → collapse sheet
          setSheetFrac(SHEET_DEFAULT_FRAC);
        } else {
          el.scrollTop += e.deltaY;
        }
      }
    }
  }, [sheetFrac]);

  // ── Desktop listings resize hover ─────────────────────────���───────────────
  const [isHoveringResize, setIsHoveringResize] = useState(false);

  // ── Desktop listings resize handlers ──────────────────────────────────────
  const handleResizePointerDown = useCallback((e: React.PointerEvent) => {
    isDraggingResizeRef.current  = true;
    setIsDraggingResize(true);
    dragStartClientX.current     = e.clientX;
    dragStartListingsW.current   = listingsWidth;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    e.preventDefault();
  }, [listingsWidth]);

  const handleResizePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDraggingResizeRef.current) return;
    const delta = e.clientX - dragStartClientX.current;
    const next  = Math.max(LISTINGS_MIN_W, Math.min(LISTINGS_MAX_W, dragStartListingsW.current + delta));
    setListingsWidth(next);
  }, []);

  const handleResizePointerUp = useCallback(() => {
    if (!isDraggingResizeRef.current) return;
    isDraggingResizeRef.current = false;
    setIsDraggingResize(false);
  }, []);

  // Global cursor lock while dragging the resize handle
  useEffect(() => {
    if (!isDraggingResize) return;
    const prev = document.body.style.cursor;
    document.body.style.cursor     = "col-resize";
    document.body.style.userSelect = "none";
    return () => {
      document.body.style.cursor     = prev;
      document.body.style.userSelect = "";
    };
  }, [isDraggingResize]);

  // ══════════════════════════════════════════════════════════════════════════
  // PANEL HEADER (search bar removed — now lives in the scroll area)
  // ══════════════════════════════════════════════════════════════════════════
  const panelHeader = null;

  // ── Search bar — scrolls with content, sits above the sticky header ──────
  const scrollableSearchBar = (
    <div ref={searchLocRef} className="relative px-4 pt-4 pb-2">
      <div className={`flex items-center bg-white dark:bg-zinc-900 border transition-colors ${searchFocused ? "border-zinc-400 dark:border-zinc-500" : "border-zinc-200 dark:border-zinc-700"}`}
        style={{ height: "42px", minHeight: "42px", borderRadius: "24px", overflow: "hidden" }}>

        <Search size={14} className="text-zinc-400 flex-shrink-0 ml-3" />

        <input
          type="text"
          placeholder="Search listings…"
          aria-label="Search listings"
          autoComplete="off"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          onFocus={() => { setSearchFocused(true); setMobileMenuOpen(false); }}
          onBlur={() => {
            setTimeout(() => {
              if (!searchLocRef.current?.contains(document.activeElement)) {
                setSearchFocused(false);
              }
            }, 150);
          }}
          className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 px-2"
          style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }} />

        {searchQuery && (
          <button onClick={() => setSearchQuery("")} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors flex-shrink-0 p-1"><X size={14} /></button>
        )}

        <button className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors flex-shrink-0 px-2">
          <SlidersHorizontal size={13.5} className="text-zinc-500 dark:text-zinc-300" />
        </button>

        {/* Vertical divider */}
        <div className="flex-shrink-0 w-px bg-zinc-200 dark:bg-zinc-700" style={{ height: 18 }} />

        {/* ── Location picker button ── */}
        <button
          ref={locBtnRef}
          onClick={() => setSearchLocOpen(o => !o)}
          className="flex items-center gap-1 pl-2 pr-3 flex-shrink-0 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", height: "42px" }}>
          <MapPin size={12} style={{ color: "#16a34a" }} className="flex-shrink-0" />
          <span className="text-zinc-500 dark:text-zinc-400 whitespace-nowrap">{selectedLocation.split(",")[0]}</span>
          <ChevronDown size={11} className="text-zinc-400 flex-shrink-0" style={{ transform: searchLocOpen ? "rotate(180deg)" : undefined, transition: "transform 0.15s" }} />
        </button>

      </div>

      {/* ── Location picker dropdown ── */}
      {searchLocOpen && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-xl overflow-hidden z-[9999]"
          style={{ position: "fixed", top: locDropTop, left: locDropLeft, minWidth: 240, borderRadius: "var(--radius)" }}>
          <button onClick={() => { setSelectedLocation("Current Location"); setSearchLocOpen(false); }}
            className="w-full flex items-center gap-2.5 px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors border-b border-zinc-100 dark:border-zinc-800 text-left"
            style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}>
            <Navigation size={13} style={{ color: "#16a34a" }} className="flex-shrink-0" />
            <span className="text-zinc-800 dark:text-zinc-200">Use current location</span>
          </button>
          {QUICK_LOCATIONS.map(loc => (
            <button key={loc.value} onClick={() => { setSelectedLocation(loc.value); setSearchLocOpen(false); }}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left ${selectedLocation === loc.value ? "bg-zinc-50 dark:bg-zinc-800/60" : ""}`}
              style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}>
              <MapPin size={12} className={`flex-shrink-0 ${selectedLocation === loc.value ? "text-green-600" : "text-zinc-400"}`} />
              <span className={selectedLocation === loc.value ? "text-zinc-900 dark:text-white" : "text-zinc-600 dark:text-zinc-400"}>{loc.label}</span>
              {selectedLocation === loc.value && <Check size={12} className="ml-auto text-green-600 flex-shrink-0" />}
            </button>
          ))}
          <div className="px-3 py-2.5 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-800 px-3 py-1.5" style={{ borderRadius: "24px" }}>
              <Search size={12} className="text-zinc-400 flex-shrink-0" />
              <input type="text" placeholder="Enter city or zip…" value={customLocationInput}
                onChange={e => setCustomLocationInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && customLocationInput.trim()) { setSelectedLocation(customLocationInput.trim()); setSearchLocOpen(false); setCustomLocationInput(""); } }}
                className="flex-1 bg-transparent outline-none text-zinc-800 dark:text-zinc-200 placeholder-zinc-400"
                style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)" }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════
  // CATEGORY BAR
  // ══════════════════════════════════════════════════════════════════════════
  const categoryBar = (
    <div className="flex-shrink-0 flex items-center gap-2 px-3" style={{ backgroundColor: "var(--background)", paddingTop: "8px", paddingBottom: "16px" }}>
      <div className="flex-1 overflow-hidden min-w-0 relative" style={{ height: 42 }}>
        {canScrollLeft && (
          <div className="absolute left-0 top-0 bottom-0 flex items-center justify-start z-10"
            style={{
              paddingLeft: "4px",
              width: "80px",
              background: "linear-gradient(to right, var(--background) 55%, transparent)",
            }}>
            <button onClick={() => {
                const el = pillsRef.current;
                if (!el) return;
                // Always snap back to 0 — prevents "For You" from appearing
                // partially off-screen after the last left-scroll click.
                el.scrollTo({ left: 0, behavior: "smooth" });
              }}
              className="hidden sm:flex w-[40px] h-[40px] rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 items-center justify-center text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              style={{ flexShrink: 0 }}>
              <ChevronLeft size={15} />
            </button>
          </div>
        )}
        <div ref={pillsRef} onScroll={updatePillScroll}
          className="flex items-center gap-2 overflow-x-auto"
          style={{ scrollbarWidth: "none", paddingLeft: "0", paddingRight: canScrollRight ? "40px" : "0", height: 42 }}>
          {locationFocused ? (
            <button
              onClick={() => {
                setSelectedLocation("Current Location");
                setLocationFocused(false);
              }}
              className="flex-shrink-0 h-[40px] flex items-center gap-2 px-3 border transition-colors whitespace-nowrap bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
              style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-medium)", borderRadius: "24px" }}>
              <MapPin size={14} className="text-green-600" />
              <span>Current location</span>
            </button>
          ) : (
            <div style={{ display: "contents" }}>
              <NeighborhoodPicker selectedIds={selectedPlaceIds} onChange={setSelectedPlaceIds} countFor={countForPlace} />
              {ALL_CATEGORIES.map(cat => {
                const isActive = selectedCategory === cat.id;
                const subOpen  = activeSubMenu === cat.id;
                const subCount = subFilters[cat.id]?.size ?? 0;
                if (cat.id === "all") {
                  return (
                    <button key="all"
                      onClick={() => { setSelectedCategory("all"); setSubFilters({}); setActiveSubMenu(null); }}
                      className={`flex-shrink-0 h-[40px] flex items-center px-3 border transition-colors whitespace-nowrap ${isActive ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white" : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"}`}
                      style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-medium)", borderRadius: "24px" }}>
                      {cat.label}
                    </button>
                  );
                }
                // ── Shared hover drives both child buttons simultaneously ──
                const isHovered = hoveredPill === cat.id;

                // Chevron is ALWAYS present in layout so the pill width never
                // changes on hover. Visibility is opacity-only.
                const chevronVisible = isSmall || isHovered || subOpen || subCount > 0;

                // Light-gray hover (matches reference screenshots, not accent/purple)
                const pillBg     = isActive ? "var(--sidebar-foreground)" : isHovered ? "#0000000f" : "var(--card)";
                const pillBorder = isActive ? "var(--sidebar-foreground)" : "var(--border)";
                const pillColor  = isActive ? "var(--card)" : "var(--foreground)";

                return (
                  <div
                    key={cat.id}
                    ref={el => { catPillRefs.current[cat.id] = el; }}
                    onMouseEnter={() => { cancelSubHide(); setHoveredPill(cat.id); }}
                    onMouseLeave={() => { startSubHide(); setHoveredPill(null); }}
                    className="flex-shrink-0 h-[40px] flex items-center whitespace-nowrap"
                    style={{
                      fontSize: "var(--text-body2)",
                      fontFamily: "var(--font-family-base)",
                      fontWeight: "var(--font-weight-medium)",
                      borderRadius: "24px",
                      border: `1px solid ${pillBorder}`,
                      backgroundColor: pillBg,
                      color: pillColor,
                      // Only colours animate; layout is always stable
                      transition: "background-color 120ms, border-color 120ms, color 120ms",
                    }}
                  >
                    {/* ── Left: icon + label ─────────────────────────────── */}
                    {/* paddingRight is fixed — chevron area is always in layout */}
                    <button
                      onClick={() => { setSelectedCategory(cat.id as CategoryFilter); setActiveSubMenu(null); }}
                      className="flex items-center gap-1.5"
                      style={{
                        height: "40px",
                        paddingLeft: "14px",
                        paddingRight: "6px",
                        borderRadius: "24px 0 0 24px",
                        background: "transparent",
                      }}
                    >
                      {cat.icon}<span>{cat.label}</span>
                    </button>

                    {/* ── Right: chevron — layout space always reserved ─��─ */}
                    {/* Width never changes; opacity fades in/out on hover.  */}
                    <button
                      onClick={() => openSubMenu(cat.id)}
                      className="flex items-center justify-center h-full"
                      aria-label={`${cat.label} subcategories`}
                      style={{
                        paddingLeft: "2px",
                        paddingRight: "11px",
                        borderRadius: "0 24px 24px 0",
                        background: "transparent",
                        opacity: chevronVisible ? 1 : 0,
                        pointerEvents: chevronVisible ? "auto" : "none",
                        transition: "opacity 130ms ease",
                      }}
                    >
                      <ChevronDown
                        size={13}
                        style={{
                          flexShrink: 0,
                          transition: "transform 200ms",
                          transform: subOpen ? "rotate(180deg)" : "rotate(0deg)",
                        }}
                      />
                      {subCount > 0 && (
                        <span
                          className="ml-1 flex items-center justify-center flex-shrink-0"
                          style={{
                            width: 16, height: 16, minWidth: 16,
                            borderRadius: "50%",
                            backgroundColor: isActive ? "var(--card)" : "var(--foreground)",
                            color: isActive ? "var(--foreground)" : "var(--card)",
                            fontSize: "10px",
                          }}
                        >
                          {subCount}
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {canScrollRight && (
          <div className="absolute right-0 top-0 bottom-0 flex items-center justify-end"
            style={{
              paddingRight: "4px",
              width: "80px",
              background: "linear-gradient(to left, var(--background) 55%, transparent)",
            }}>
            <button onClick={() => pillsRef.current?.scrollBy({ left: 250, behavior: "smooth" })}
              className="hidden sm:flex w-[40px] h-[40px] rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 items-center justify-center text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              style={{ flexShrink: 0 }}>
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // ���═════════════════════════════════════════════════════════════════════════
  // CARD LIST
  // ══════════════════════════════════════════════════════════════════════════

  // ── Layout picker — four icons matching category nav pill style ───────────
  const LAYOUT_MODES: { mode: LayoutMode; icon: React.ReactNode; label: string }[] = [
    { mode: "single",        icon: <Rows3 size={10} />,           label: "Single" },
    { mode: "grid",          icon: <LayoutGrid size={10} />,      label: "Grid" },
    { mode: "compact-image", icon: <LayoutList size={10} />,      label: "Image list" },
    { mode: "compact-text",  icon: <List size={10} />,            label: "Text list" },
  ];

  const cardListHeader = (
    <div
      className="px-4 flex items-center gap-2"
      style={{ height: 52, backgroundColor: "var(--background)" }}
    >
      {/* Title + count — left, stacked */}
      <div className="flex flex-col items-start min-w-0 flex-1">
        <span className="text-zinc-900 dark:text-white truncate"
          style={{ fontSize: 18, fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-medium)", lineHeight: 1.3, overflow: "visible" }}>
          Listings for you
        </span>
        <span className="flex-shrink-0"
          style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", lineHeight: 1.3, color: "var(--text-muted)" }}>
          {filteredItems.length} results
        </span>
      </div>

      {/* Layout mode pills — right, matching category nav pill style */}
      <div
        className="flex items-center flex-shrink-0"
        style={{ gap: "8px" }}
        role="group"
        aria-label="Listing layout"
      >
        {LAYOUT_MODES.map(({ mode, icon, label }) => {
          const active = layoutMode === mode;
          return (
            <button
              key={mode}
              title={label}
              aria-label={label}
              aria-pressed={active}
              onClick={() => {
                setLayoutMode(mode);
                localStorage.setItem("savedView_layoutMode", mode);
              }}
              className="transition-colors duration-150"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 34,
                height: 34,
                borderRadius: "50%",
                border: "none",
                cursor: "pointer",
                backgroundColor: active ? "var(--muted)" : "transparent",
                color: active ? "#000000" : "var(--muted-foreground)",
                fontFamily: "var(--font-family-base)",
              }}
              onMouseEnter={e => {
                if (!active) {
                  const btn = e.currentTarget as HTMLButtonElement;
                  btn.style.backgroundColor = "var(--muted)";
                  btn.style.color = "var(--foreground)";
                }
              }}
              onMouseLeave={e => {
                if (!active) {
                  const btn = e.currentTarget as HTMLButtonElement;
                  btn.style.backgroundColor = "transparent";
                  btn.style.color = "var(--muted-foreground)";
                }
              }}
            >
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", transform: "scale(1.4375)", pointerEvents: "none" }}>
                {icon}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const layoutPickerRow = null;

  const cardListContent = (
    <div className="px-4 pb-8">
      {displayedItems.length === 0 ? (
        <div className="text-center py-16">
          <p style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", color: "var(--muted-foreground)" }}>
            No listings found.
          </p>
        </div>

      ) : layoutMode === "grid" ? (
        <div className="flex gap-4">
          <div className="flex-1 min-w-0 flex flex-col gap-4">
            {displayedItems.filter((_, i) => i % 2 === 0).map((item, idx) => (
              <motion.div key={item.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, delay: idx < 4 ? idx * 0.04 : 0 }}>
                <ListingCard2 {...cp(item)} layoutMode="grid" />
              </motion.div>
            ))}
          </div>
          <div className="flex-1 min-w-0 flex flex-col gap-4">
            <SponsoredCard height={160} />
            {displayedItems.filter((_, i) => i % 2 !== 0).map((item, idx) => (
              <motion.div key={item.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, delay: idx < 4 ? idx * 0.04 + 0.02 : 0 }}>
                <ListingCard2 {...cp(item)} layoutMode="grid" />
              </motion.div>
            ))}
          </div>
        </div>

      ) : layoutMode === "compact-image" ? (
        <div className="flex flex-col gap-3">
          {displayedItems.map((item, idx) => {
            const dotColor = item.status ? STATUS_DOT[item.status] ?? null : null;
            const showSponsored = (idx === 5 || (idx > 5 && (idx - 5) % 12 === 0)) && idx < displayedItems.length - 1;
            const discPct = item.originalPrice ? Math.round((1 - item.price / item.originalPrice) * 100) : null;
            return (
              <div key={item.id} className="contents">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18, delay: idx < 8 ? idx * 0.025 : 0 }}>
                  <div
                    onMouseEnter={() => handleHover(item.id)} onMouseLeave={() => handleHover(null)}
                    onClick={() => handleCardClick(item)}
                    className={`flex overflow-hidden cursor-pointer transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 bg-white dark:bg-zinc-900 border ${hoveredId === item.id || selectedPinId === item.id ? "border-zinc-300 dark:border-zinc-600 shadow-[0_2px_3px_-1px_#0000000d,0_1px_2px_-1px_#0000000d]" : "border-zinc-100 dark:border-zinc-800 shadow-[0_1px_3px_#0000000f] hover:shadow-sm hover:border-zinc-200 dark:hover:border-zinc-700"}`}
                    style={{ borderRadius: "var(--radius)" }}
                  >
                    {/* ── Left: square image (same ratio as Nearby Listings) ── */}
                    {item.images[0] && (
                      <div className="flex-shrink-0 relative" style={{ width: 180, minHeight: 180 }}>
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="absolute inset-0 w-full h-full object-cover"
                          style={{ borderTopLeftRadius: "var(--radius)", borderBottomLeftRadius: "var(--radius)" }}
                        />
                        {discPct && (
                          <div
                            className="absolute top-1.5 left-1.5 bg-red-500 text-white px-1.5 py-0.5"
                            style={{ borderRadius: "calc(var(--radius) / 2)", fontSize: "var(--text-overline)", fontFamily: "var(--font-family-base)", fontWeight: 600, lineHeight: 1.3 }}
                          >
                            {discPct}% off
                          </div>
                        )}
                      </div>
                    )}

                    {/* ── Right: details matching Nearby Listings format ── */}
                    <div className="flex-1 min-w-0 flex flex-col" style={{ padding: "10px 10px 10px 12px" }}>
                      {/* Price row */}
                      <div className="flex items-baseline gap-1.5 mb-0.5">
                        <span style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body1)", fontWeight: 700, color: "#090" }}>
                          ${item.price.toLocaleString()}
                        </span>
                        {item.originalPrice && (
                          <span className="text-zinc-400 dark:text-zinc-600 line-through" style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", fontWeight: 400 }}>
                            ${item.originalPrice.toLocaleString()}
                          </span>
                        )}
                      </div>

                      {/* Title — 2 lines */}
                      <div
                        className="text-zinc-800 dark:text-zinc-100 mb-1"
                        style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-bold)", lineHeight: 1.35, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
                      >
                        {item.title}
                      </div>

                      {/* Description — 2 lines + "show more" */}
                      <CompactImageDesc desc={item.description} onCardClick={() => handleCardClick(item)} />

                      {/* Timestamp */}
                      <div className="flex items-center gap-1 mb-2" style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", color: "var(--muted-foreground)" }}>
                        <span className="flex-shrink-0">{item.timeAgo}</span>
                      </div>

                      {/* Seller + city + context menu */}
                      <div className="flex items-center gap-2 mt-auto">
                        <SellerHoverCard item={item} followedUsers={followedUsers} onFollowToggle={toggleFollow} onOpenDM={onOpenDM}>
                          <div className="relative flex-shrink-0">
                            <img
                              src={item.avatarUrl} alt=""
                              onClick={(e) => { e.stopPropagation(); onOpenDM?.(item.username, item.displayName, item.avatarUrl, item.status === "online", item.title); }}
                              className="w-10 h-10 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
                            />
                            {dotColor && <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-zinc-900" style={{ backgroundColor: dotColor }} />}
                          </div>
                        </SellerHoverCard>
                        <div className="flex flex-col min-w-0 flex-1">
                          <span
                            onClick={(e) => { e.stopPropagation(); onOpenDM?.(item.username, item.displayName, item.avatarUrl, item.status === "online", item.title); }}
                            className="text-zinc-700 dark:text-zinc-300 cursor-pointer hover:underline truncate"
                            style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-medium)" }}
                          >
                            {item.displayName}
                          </span>
                          <div className="flex items-center gap-0.5" style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", color: "var(--muted-foreground)" }}>
                            <MapPin size={10} className="flex-shrink-0" />
                            <span className="truncate">{placeLabel(item.lat, item.lng) ?? (item.hideAddress ? getPrivacyLocation(item.id) : item.location.split(",")[0])}</span>
                          </div>
                        </div>
                        <button
                          onClick={(e) => handleMenuOpen(item, e)}
                          className="p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors rounded flex-shrink-0"
                        >
                          <MoreHorizontal size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
                {showSponsored && <SponsoredCardCompact key={`sp-ci-${idx}`} />}
              </div>
            );
          })}
        </div>

      ) : layoutMode === "compact-text" ? (
        <div className="flex flex-col gap-2">
          {displayedItems.map((item, idx) => {
            const showSponsored = (idx === 5 || (idx > 5 && (idx - 5) % 12 === 0)) && idx < displayedItems.length - 1;
            return (
            <div key={item.id} className="contents">
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.14, delay: idx < 8 ? idx * 0.02 : 0 }}>
                <div
                  onMouseEnter={() => handleHover(item.id)} onMouseLeave={() => handleHover(null)}
                  onClick={() => handleCardClick(item)}
                  className={`flex items-center gap-3 cursor-pointer transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 bg-white dark:bg-zinc-900 border ${hoveredId === item.id || selectedPinId === item.id ? "border-zinc-300 dark:border-zinc-600 shadow-[0_2px_3px_-1px_#0000000d,0_1px_2px_-1px_#0000000d]" : "border-zinc-100 dark:border-zinc-800 shadow-[0_1px_3px_#0000000f] hover:shadow-sm hover:border-zinc-200"}`}
                  style={{ borderRadius: "var(--radius)", padding: "10px 12px" }}>
                  <span className="flex-shrink-0" style={{ fontSize: "var(--text-body1)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-bold)", color: "#16a34a", minWidth: 58 }}>
                    ${item.price.toLocaleString()}
                  </span>
                  <span className="flex-1 min-w-0 text-zinc-900 dark:text-white truncate" style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-bold)" }}>
                    {item.title}
                  </span>
                  <span className="flex-shrink-0 hidden sm:flex items-center gap-0.5" style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", color: "var(--text-muted)" }}>
                    <MapPin size={10} className="flex-shrink-0" aria-hidden="true" />
                    {placeLabel(item.lat, item.lng) ?? (item.hideAddress ? getPrivacyLocation(item.id) : item.location.split(",")[0])}
                  </span>
                  <span className="flex-shrink-0" style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", color: "var(--text-muted)" }}>
                    {item.timeAgo}
                  </span>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button onClick={(e) => handleMenuOpen(item, e)} className="p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors rounded">
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                </div>
              </motion.div>
              {showSponsored && <SponsoredCardCompact key={`sp-ct-${idx}`} />}
            </div>
            );
          })}
        </div>

      ) : (
        <div className="flex flex-col gap-4 w-full">
          {displayedItems.map((item, idx) => {
            const showSponsored = (idx === 5 || (idx > 5 && (idx - 5) % 12 === 0)) && idx < displayedItems.length - 1;
            return (
            <div key={item.id} className="contents">
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, delay: idx < 6 ? idx * 0.04 : 0 }}>
                <ListingCard2 {...cp(item)} layoutMode="single" />
              </motion.div>
              {showSponsored && <SponsoredCardCompact key={`sp-s-${idx}`} />}
            </div>
            );
          })}
        </div>
      )}

      {/* ── Infinite scroll trigger ── */}
      <div ref={loaderRef} className="flex justify-center py-8">
        {isLoadingMore && (
          <div className="flex items-center gap-2 text-zinc-500">
            <Loader2 size={16} className="animate-spin" />
            <span style={{ fontSize: "12px", fontFamily: "var(--font-family-base)" }}>Loading more...</span>
          </div>
        )}
        {!hasMore && displayedItems.length > 0 && (
          <p className="text-zinc-300 dark:text-zinc-600" style={{ fontSize: "11px", fontFamily: "var(--font-family-base)" }}>
            You've seen all {filteredItems.length} listing{filteredItems.length !== 1 ? "s" : ""} 🎉
          </p>
        )}
      </div>
    </div>
  );

  const cardList = (
    <div style={{ minHeight: "100%", height: "100%" }}>
      {cardListHeader}
      {layoutPickerRow}
      {cardListContent}
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════
  // DETAIL OVERLAY
  // Mobile → full-screen portal over everything.
  // Desktop → rendered inline inside the listings column (absolute inset-0).
  // ══════════════════════════════════════════════════════════════════════════
  // Mobile-only portal (isSmall)
  const mobileDetailOverlay = isSmall ? createPortal(
    <AnimatePresence mode="wait">
      {selectedListing && (
        <motion.div
          key={selectedListing.id}
          className="fixed inset-0"
          style={{ zIndex: 9990, backgroundColor: "var(--background)" }}
          initial={{ x: "-100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "-100%", opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          <ListingDetail listing={selectedListing} onClose={handleCloseDetail}
            onLike={toggleLike} onBookmark={toggleBookmark} onOpenDM={onOpenDM} onRepost={onRepost}
            isLiked={isLikedCtx(selectedListing.id)} isBookmarked={bookmarkedItems.has(selectedListing.id)}
            backLabel={viewTitle}
            onSelectListing={item => { setSelectedListing(item); setSelectedPinId(item.id); }}
            onGetDirections={item => { handleCloseDetail(); handleGetDirections(item); }} />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  ) : null;

  // Desktop inline detail (constrained to listings column)
  const desktopDetailOverlay = !isSmall ? (
    <AnimatePresence mode="wait">
      {selectedListing && (
        <motion.div
          key={selectedListing.id}
          className="absolute inset-0"
          style={{ zIndex: 500, backgroundColor: "var(--background)" }}
          initial={{ x: "-100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "-100%", opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          <ListingDetail listing={selectedListing} onClose={handleCloseDetail}
            onLike={toggleLike} onBookmark={toggleBookmark} onOpenDM={onOpenDM} onRepost={onRepost}
            isLiked={isLikedCtx(selectedListing.id)} isBookmarked={bookmarkedItems.has(selectedListing.id)}
            backLabel={viewTitle}
            onSelectListing={item => { setSelectedListing(item); setSelectedPinId(item.id); }}
            onGetDirections={item => { handleGetDirections(item); }} />
        </motion.div>
      )}
    </AnimatePresence>
  ) : null;

  // ══════════════════════════════════════════════════════════════════════════
  // MAP SECTION
  // ══════════════════════════════════════════════════════════════════════════
  // ── Pan-vertical offset: centres the selected pin in the visible map area
  // above the bottom sheet. Recomputed whenever the sheet position changes.
  // On desktop (small=false) no vertical compensation is needed.
  const mobilePanVerticalOffset = (containerHeight / 2) * (1 - sheetFrac);

  const mapSection = (small = false) => (
    <div className={`relative overflow-hidden ${small ? "" : "flex-1"}`}
      style={{ width: "100%", height: "100%" }}>
      <MapComponent
        darkMode={darkMode}
        hideZoomControls
        zoomRef={zoomRef}

        listingPins={listingPins}
        selectedPinId={selectedPinId}
        hoveredPinId={hoveredId}
        carouselActiveId={carouselActiveId}
        panVerticalOffset={small ? mobilePanVerticalOffset : 0}
        searchAsMapMoves={searchAsMapMoves}
        routeLine={routeLine}
        selectedPlaceIds={selectedPlaceIds}
        showAreaOutlines
        onPlaceClick={id => setSelectedPlaceIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])}
        onMapBoundsChange={searchAsMapMoves ? handleMapBoundsChange : undefined}
        onPinSelect={id => {
          if (!id) {
            setSelectedPinId(null);
            setCarouselOpen(false);
            setCarouselActiveId(null);
            // On desktop, also close the detail panel
            if (!small) setSelectedListing(null);
            return;
          }
          setRouteLine(null); // clear any plotted directions when a new pin is selected
          setSelectedPinId(id);
          setCarouselActiveId(id);
          if (small) {
            // Mobile: open the bottom-sheet carousel
            setCarouselOpen(true);
            setSheetFrac(SHEET_DEFAULT_FRAC);
          } else {
            // Desktop: open listing detail panel, slides in from left
            const found =
              filteredItems.find(it => it.id === id) ??
              ALL_LISTINGS.find(it => it.id === id) ??
              null;
            setSelectedListing(found);
          }
        }}
      />

      {/* Desktop map tools — top-right, identical layout to mobile */}
      {!small && (
        <div style={{ display: "contents" }}>
          {/* Active route indicator — clear route button */}
          {routeLine && (
            <div className="absolute z-[900] flex items-center gap-2 px-3 py-2 shadow-lg bg-blue-600 text-white" style={{ top: 12, right: 60, borderRadius: "var(--radius)", fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-medium)" }}>
              <Navigation size={13} />
              <span>Route active</span>
              <button onClick={() => setRouteLine(null)} className="ml-1 hover:opacity-70 transition-opacity" aria-label="Clear route"><X size={13} /></button>
            </div>
          )}

          {/* Zoom + radius controls — top-right */}
          <div
            className="absolute right-3 flex flex-col gap-2"
            style={{ top: "80px", zIndex: 900 }}
          >
            <button
              onClick={() => zoomRef.current?.zoomIn()}
              aria-label="Zoom in"
              className="w-9 h-9 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/80 shadow-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
              style={{ borderRadius: "var(--radius)" }}
            ><Plus size={15} /></button>
            <button
              onClick={() => zoomRef.current?.zoomOut()}
              aria-label="Zoom out"
              className="w-9 h-9 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/80 shadow-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
              style={{ borderRadius: "var(--radius)" }}
            ><Minus size={15} /></button>
            <button
              onClick={() => zoomRef.current?.resetView()}
              aria-label="Reset view"
              title="Back to Austin"
              className="w-9 h-9 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/80 shadow-lg flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
              style={{ borderRadius: "var(--radius)" }}
            ><Navigation2 size={14} /></button>

            {/* ── Radius picker dropdown ── */}
            <div style={{ height: 4 }} />
            <div style={{ position: "relative" }}>
              <button
                onClick={() => setRadiusDropdownOpen(o => !o)}
                title="Search radius"
                className="w-9 h-9 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/80 shadow-lg flex items-center justify-center transition-colors hover:bg-white dark:hover:bg-zinc-800"
                style={{
                  borderRadius: "var(--radius)",
                  fontFamily: "var(--font-family-base)",
                  fontSize: "11px",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "var(--foreground)",
                  letterSpacing: "0.01em",
                  lineHeight: 1,
                  flexDirection: "column",
                  gap: 1,
                }}
              >
                <span style={{ fontSize: "11px", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-semibold)", color: "var(--foreground)", display: "block", lineHeight: 1 }}>{searchRadiusMiles}</span>
                <span style={{ fontSize: "9.5px", fontFamily: "var(--font-family-base)", color: "var(--muted-foreground)", display: "block", lineHeight: 1 }}>mi</span>
              </button>
              {radiusDropdownOpen && (
                <div
                  className="absolute right-0 bg-white/98 dark:bg-zinc-900/98 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/80 shadow-xl overflow-hidden"
                  style={{ top: "calc(100% + 4px)", borderRadius: "var(--radius)", minWidth: 64, zIndex: 1000 }}
                >
                  {[5, 10, 15, 20, 25].map((mi, i) => {
                    const isActive = searchRadiusMiles === mi;
                    return (
                      <button
                        key={mi}
                        onClick={() => { setSearchRadiusMiles(mi); setRadiusDropdownOpen(false); }}
                        className="w-full flex items-center justify-between px-3 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800"
                        style={{
                          height: 32,
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-body3)",
                          fontWeight: isActive ? "var(--font-weight-semibold)" : "var(--font-weight-regular)",
                          color: isActive ? "var(--foreground)" : "var(--muted-foreground)",
                          borderBottom: i < 4 ? "1px solid var(--border)" : "none",
                          cursor: "pointer",
                        }}
                      >
                        <span>{mi} mi</span>
                        {isActive && <Check size={11} style={{ color: "var(--foreground)", flexShrink: 0 }} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* "Search as map moves" toggle — bottom-left */}
          <div className="absolute z-[900]" style={{ bottom: 16, left: 12 }}>
            <button
              onClick={() => {
                const next = !searchAsMapMoves;
                setSearchAsMapMoves(next);
                if (!next) {
                  setMapBoundsFilter(null);
                  pendingBoundsRef.current = null;
                }
              }}
              className="flex items-center gap-2 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/80 shadow-lg px-3 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
              style={{ borderRadius: "var(--radius)", height: "32px", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)" }}
            >
              <span
                className="flex-shrink-0 flex items-center justify-center border transition-colors"
                style={{
                  width: 14, height: 14, borderRadius: "3px",
                  borderColor: searchAsMapMoves ? "var(--primary, #18181b)" : "var(--muted-foreground, #a1a1aa)",
                  backgroundColor: searchAsMapMoves ? "var(--primary, #18181b)" : "transparent",
                }}
              >
                {searchAsMapMoves && <Check size={9} strokeWidth={3} style={{ color: "var(--primary-foreground, #fff)" }} />}
              </span>
              <span style={{ color: "var(--foreground)", whiteSpace: "nowrap" }}>
                {searchAsMapMoves ? "Redo search in map" : "Search as map moves"}
              </span>
            </button>
          </div>

          {/* Carousel is mobile-only — not shown on desktop */}
        </div>
      )}
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div className="flex h-full overflow-hidden" style={{ fontFamily: "var(--font-family-base)", backgroundColor: "var(--background)" }}>

      {/* ── Screen-reader live region: announces filter/sort result count changes ── */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap", pointerEvents: "none" }}
      >
        {ariaAnnouncement}
      </div>

      {isSmall ? (
        <div className="relative w-full h-full overflow-hidden flex flex-col">

          {/* MobileSidebarPanel is rendered globally by MainLayout → MobileSidebar; no duplicate needed here */}

          {/* ── dead embedded sidebar JSX removed — sidebar lives in MobileSidebar.tsx ── */}

              {/* ── Mobile map + sheet ─────────────────────────────────────── */}
              {/* dead sidebar footer/portals/push-wrapper removed */}

          {/* portals removed — handled by MobileSidebar.tsx */}
          {false && createPortal(
            <div
              ref={mobileEllipsisPopoverRef}
              onClick={e => e.stopPropagation()}
              style={{
                position: "fixed",
                top: mobileEllipsisPos.top,
                left: mobileEllipsisPos.left,
                zIndex: 9999,
                width: "224px",
                borderRadius: "var(--radius)",
                border: "1px solid var(--border)",
                backgroundColor: "var(--card)",
                boxShadow: "0 8px 32px #0000002e, 0 2px 8px #0000001a",
                overflow: "hidden",
              }}
            >
              {/* Edit Profile */}
              <button
                onClick={() => { navigate("/profile"); setMobileEllipsisOpen(false); setMobileMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-4 transition-colors"
                style={{ height: "48px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)" }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                <User size={16} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                <span>Edit Profile</span>
              </button>
              {/* Settings */}
              <button
                onClick={() => { navigate("/settings"); setMobileEllipsisOpen(false); setMobileMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-4 transition-colors"
                style={{ height: "48px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", borderTop: "1px solid var(--border)" }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                <Settings size={16} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                <span>Settings</span>
              </button>
              {/* Dark Mode */}
              <button
                onClick={() => setDarkMode((d: boolean) => !d)}
                className="w-full flex items-center gap-3 px-4 transition-colors"
                style={{ height: "48px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", borderTop: "1px solid var(--border)" }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                <Moon size={16} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                <span className="flex-1 text-left">Dark mode</span>
                <div style={{ position: "relative", width: "34px", height: "18px", borderRadius: "9px", backgroundColor: appDarkMode ? "var(--foreground)" : "var(--muted)", transition: "background-color 0.2s", flexShrink: 0 }}>
                  <span style={{ position: "absolute", top: "2px", left: appDarkMode ? "18px" : "2px", width: "14px", height: "14px", borderRadius: "50%", backgroundColor: "var(--background)", transition: "left 0.2s" }} />
                </div>
              </button>
              {/* Help */}
              <button
                onClick={() => setMobileHelpOpen(o => !o)}
                className="w-full flex items-center gap-3 px-4 transition-colors"
                style={{ height: "48px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", borderTop: "1px solid var(--border)", backgroundColor: mobileHelpOpen ? "var(--muted)" : "transparent" }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                onMouseLeave={e => { if (!mobileHelpOpen) e.currentTarget.style.backgroundColor = "transparent"; }}
              >
                <HelpCircle size={16} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                <span className="flex-1 text-left">Help</span>
                <ChevronDown size={14} style={{ color: "var(--muted-foreground)", transition: "transform 0.2s", transform: mobileHelpOpen ? "rotate(0deg)" : "rotate(-90deg)" }} />
              </button>
              {mobileHelpOpen && (
                <div style={{ backgroundColor: "var(--muted)", borderTop: "1px solid var(--border)" }}>
                  {[
                    { icon: FileText,      label: "Documentation",   ext: true  },
                    { icon: MessageSquare, label: "Community Forum",  ext: false },
                    { icon: LifeBuoy,      label: "Provide Feedback", ext: false },
                    { icon: Bug,           label: "Report a Bug",    ext: false },
                  ].map(h => (
                    <button
                      key={h.label}
                      onClick={() => { if (h.ext) window.open(`${window.location.origin}${window.location.pathname}?docs=1`, "_blank", "noopener,noreferrer"); setMobileEllipsisOpen(false); setMobileHelpOpen(false); }}
                      className="w-full flex items-center gap-3 pl-10 pr-4 transition-colors"
                      style={{ height: "44px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", fontWeight: "var(--font-weight-medium)", borderBottom: "1px solid var(--border)" }}
                      onMouseEnter={e => (e.currentTarget.style.backgroundColor = "#0000000f")}
                      onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                    >
                      <h.icon size={15} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                      <span className="flex-1 text-left">{h.label}</span>
                      {h.ext && <ExternalLink size={12} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />}
                    </button>
                  ))}
                </div>
              )}
              {/* Sign Out */}
              <button
                className="w-full flex items-center gap-3 px-4 transition-colors"
                style={{ height: "48px", color: "var(--destructive)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", borderTop: "1px solid var(--border)" }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                <LogOut size={16} style={{ color: "var(--destructive)", opacity: 0.8, flexShrink: 0 }} />
                <span>Sign out</span>
              </button>
            </div>,
            document.body
          )}

          {/* ── Account submenu floating popover (portal) ── */}
          {mobileAccountOpen && accountMenuPos && createPortal(
            <div
              ref={accountMenuPopoverRef}
              style={{
                position: "fixed",
                top: accountMenuPos.top,
                left: accountMenuPos.left,
                zIndex: 9999,
                width: "224px",
                borderRadius: "var(--radius)",
                border: "1px solid var(--border)",
                backgroundColor: "var(--card)",
                boxShadow: "0 8px 32px #0000002e, 0 2px 8px #0000001a",
                overflow: "hidden",
              }}
            >
              {/* Edit Profile */}
              <button
                onClick={() => { navigate("/profile"); setMobileMenuOpen(false); setMobileAccountOpen(false); }}
                className="w-full flex items-center gap-3 px-4 transition-colors"
                style={{ height: "48px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)" }}
              >
                <User size={16} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                <span>Edit Profile</span>
              </button>
              {/* Settings */}
              <button
                onClick={() => { navigate("/settings"); setMobileMenuOpen(false); setMobileAccountOpen(false); }}
                className="w-full flex items-center gap-3 px-4 transition-colors"
                style={{ height: "48px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", borderTop: "1px solid var(--border)" }}
              >
                <Settings size={16} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                <span>Settings</span>
              </button>
              {/* Dark Mode */}
              <button
                onClick={() => setDarkMode((d: boolean) => !d)}
                className="w-full flex items-center gap-3 px-4 transition-colors"
                style={{ height: "48px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", borderTop: "1px solid var(--border)" }}
              >
                <Moon size={16} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                <span className="flex-1 text-left">Dark mode</span>
                <div style={{ position: "relative", width: "34px", height: "18px", borderRadius: "9px", backgroundColor: appDarkMode ? "var(--foreground)" : "var(--muted)", transition: "background-color 0.2s", flexShrink: 0 }}>
                  <span style={{ position: "absolute", top: "2px", left: appDarkMode ? "18px" : "2px", width: "14px", height: "14px", borderRadius: "50%", backgroundColor: "var(--background)", transition: "left 0.2s" }} />
                </div>
              </button>
              {/* Help */}
              <button
                onClick={() => setMobileHelpOpen(o => !o)}
                className="w-full flex items-center gap-3 px-4 transition-colors"
                style={{ height: "48px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", borderTop: "1px solid var(--border)", backgroundColor: mobileHelpOpen ? "var(--muted)" : "transparent" }}
              >
                <HelpCircle size={16} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                <span className="flex-1 text-left">Help</span>
                <ChevronDown size={14} style={{ color: "var(--muted-foreground)", transition: "transform 0.2s", transform: mobileHelpOpen ? "rotate(0deg)" : "rotate(-90deg)" }} />
              </button>
              {mobileHelpOpen && (
                <div style={{ backgroundColor: "var(--muted)", borderTop: "1px solid var(--border)" }}>
                  {[
                    { icon: FileText,      label: "Documentation",   ext: true  },
                    { icon: MessageSquare, label: "Community Forum",  ext: false },
                    { icon: LifeBuoy,      label: "Provide Feedback", ext: false },
                    { icon: Bug,           label: "Report a Bug",    ext: false },
                  ].map(h => (
                    <button
                      key={h.label}
                      onClick={() => { if (h.ext) window.open(`${window.location.origin}${window.location.pathname}?docs=1`, "_blank", "noopener,noreferrer"); setMobileAccountOpen(false); setMobileHelpOpen(false); }}
                      className="w-full flex items-center gap-3 pl-10 pr-4 transition-colors"
                      style={{ height: "44px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", fontWeight: "var(--font-weight-medium)", borderBottom: "1px solid var(--border)" }}
                    >
                      <h.icon size={15} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                      <span className="flex-1 text-left">{h.label}</span>
                      {h.ext && <ExternalLink size={12} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />}
                    </button>
                  ))}
                </div>
              )}
              {/* Sign Out */}
              <button
                className="w-full flex items-center gap-3 px-4 transition-colors"
                style={{ height: "48px", color: "var(--destructive)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", borderTop: "1px solid var(--border)" }}
              >
                <LogOut size={16} style={{ color: "var(--destructive)", opacity: 0.8, flexShrink: 0 }} />
                <span>Sign out</span>
              </button>
            </div>,
            document.body
          )}

          {/* Main Content Area — pushed right when sidebar opens */}
          {/* ── Tap-to-close overlay — covers the whole page except the sidebar.
              z-170: above main content (160) but below sidebar (200).
              Hamburger button (z-600) stays tappable above the overlay. ── */}
          <div
            className="absolute inset-0"
            style={{
              zIndex: 170,
              backgroundColor: "#00000066",
              opacity: mobileMenuOpen ? 1 : 0,
              visibility: mobileMenuOpen ? "visible" : "hidden",
              transition: mobileMenuOpen
                ? "opacity 0ms, visibility 0ms"
                : "opacity 220ms cubic-bezier(0.4, 0, 0.2, 1), visibility 0ms linear 220ms",
              pointerEvents: mobileMenuOpen ? "auto" : "none",
              cursor: mobileMenuOpen ? "pointer" : "default",
            }}
            onClick={() => mobileMenuOpen && setMobileMenuOpen(false)}
          />

          <div
            className="absolute inset-0 flex flex-col"
            style={{
              zIndex: 160,
              transform: mobileMenuOpen ? "translateX(270px)" : "translateX(0)",
              transition: "transform 300ms cubic-bezier(0.4, 0, 0.2, 1)",
              willChange: "transform",
            }}
          >

            {/* ════════════════════════════════════════════════════════════
                MOBILE HEADER — two rows:
                  Row 1 (52px):  hamburger | logo | profile icon
                  Row 2 (68px):  16px top pad + 44px search pill + 8px bot pad
                Total: MOBILE_HEADER_H = 120px
            ════════════════════════════════════════════════════════════ */}
            <div
              className="flex-shrink-0 flex flex-col"
              style={{
                position: "relative",
                backgroundColor: "transparent",
                zIndex: 1000,
              }}
            >
            </div>

            {/* ── Map + Bottom Sheet container ─────────────────────────────
                The map fills the full container as a fixed background layer.
                The bottom sheet overlays it from below, draggable upward.
            ─────��─────────���─────────────────────────────────────────────── */}
            <div ref={containerRef} className="relative flex-1 min-h-0">

              {/* Map: always behind, fills full container.
                  transform:translateZ(0) promotes to its own GPU compositing
                  layer and creates a stacking context that contains Leaflet's
                  internal z-indices (400–700), so our sheet at z-[800] reliably
                  sits on top of ALL Leaflet panes without interfering with
                  mobile touch-event routing (unlike isolation:isolate+zIndex:0). */}
              <div className="absolute inset-0" style={{ transform: "translateZ(0)" }}>
                {mapSection(true)}
              </div>

              {/* ── Floating Search pill — overlays map, detached from header ── */}
              <div
                style={{
                  position: "absolute",
                  top: "12px",
                  left: "16px",
                  right: "16px",
                  zIndex: 490,
                  pointerEvents: "auto",
                }}
              >
                <button
                  onClick={() => setSearchFocused(true)}
                  className="w-full flex items-center gap-2.5"
                  style={{
                    height: "44px",
                    paddingLeft: "16px",
                    paddingRight: "16px",
                    borderRadius: "999px",
                    border: "1.5px solid var(--border)",
                    backgroundColor: "#ffffffb8",
                    backdropFilter: "blur(12px)",
                    WebkitBackdropFilter: "blur(12px)",
                    boxShadow: "0 2px 8px #0000001f",
                    cursor: "text",
                    textAlign: "left",
                  }}
                  aria-label="Open search"
                >
                  <Search size={16} style={{ flexShrink: 0, color: "var(--primary)", opacity: 0.7 }} />
                  <span style={{
                    flex: 1,
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-body2)",
                    color: "var(--muted-foreground)",
                    opacity: 0.65,
                  }}>
                    {searchQuery || "Search…"}
                  </span>
                  {searchQuery && (
                    <span
                      style={{
                        fontSize: "var(--text-label)",
                        fontFamily: "var(--font-family-base)",
                        fontWeight: "var(--font-weight-medium)",
                        color: "var(--primary)",
                        flexShrink: 0,
                      }}
                    >
                      ✕
                    </span>
                  )}
                </button>
              </div>

              {/* "Search as map moves" toggle — top-left, below search pill */}
              <div
                className="absolute sm:left-3 sm:top-16 right-3 bottom-6 sm:bottom-auto sm:right-auto z-[900] flex items-end sm:items-start justify-end sm:justify-start"
                style={{
                  opacity: isSheetAtTop ? 0 : 1,
                  pointerEvents: isSheetAtTop ? "none" : "auto",
                  transition: "opacity 0.25s ease",
                }}
              >
                <button
                  onClick={() => {
                    const next = !searchAsMapMoves;
                    setSearchAsMapMoves(next);
                    if (!next) { setMapBoundsFilter(null); pendingBoundsRef.current = null; }
                  }}
                  className="flex items-center gap-2 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/80 shadow-lg px-3 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
                  style={{ borderRadius: "var(--radius)", height: "32px", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)" }}
                >
                  <span
                    className="flex-shrink-0 flex items-center justify-center border transition-colors"
                    style={{
                      width: 13, height: 13, borderRadius: "3px",
                      borderColor: searchAsMapMoves ? "var(--primary, #18181b)" : "var(--muted-foreground, #a1a1aa)",
                      backgroundColor: searchAsMapMoves ? "var(--primary, #18181b)" : "transparent",
                    }}
                  >
                    {searchAsMapMoves && <Check size={8} strokeWidth={3} style={{ color: "var(--primary-foreground, #fff)" }} />}
                  </span>
                  <span style={{ color: "var(--foreground)", whiteSpace: "nowrap" }}>
                    {searchAsMapMoves ? "Redo search in map" : "Search as map moves"}
                  </span>
                </button>
              </div>

              {/* ── Active route indicator (mobile) — below "Search as map moves" ── */}
              {routeLine && (
                <div
                  className="absolute z-[900] flex items-center gap-2"
                  style={{
                    top: 104, left: 12,
                    padding: "6px 10px",
                    borderRadius: "var(--radius)",
                    backgroundColor: "#2563eb",
                    color: "#fff",
                    fontSize: "var(--text-body3)",
                    fontFamily: "var(--font-family-base)",
                    fontWeight: "var(--font-weight-medium)",
                    boxShadow: "0 2px 8px #00000040",
                    opacity: isSheetAtTop ? 0 : 1,
                    pointerEvents: isSheetAtTop ? "none" : "auto",
                    transition: "opacity 0.25s ease",
                  }}
                >
                  <Navigation size={12} />
                  <span>Route active</span>
                  <button
                    onClick={() => setRouteLine(null)}
                    className="ml-1 hover:opacity-70 transition-opacity"
                    aria-label="Clear route"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}

              {/* Zoom + radius picker — right side, fade out when sheet fully expanded */}
              <div
                className="absolute right-3 z-[900] flex flex-col gap-2"
                style={{
                  top: "80px",
                  opacity: isSheetAtTop ? 0 : 1,
                  pointerEvents: isSheetAtTop ? "none" : "auto",
                  transition: "opacity 0.25s ease",
                }}
              >
                <button onClick={() => zoomRef.current?.zoomIn()} aria-label="Zoom in"
                  className="w-9 h-9 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/80 shadow-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
                  style={{ borderRadius: "var(--radius)" }}><Plus size={15} /></button>
                <button onClick={() => zoomRef.current?.zoomOut()} aria-label="Zoom out"
                  className="w-9 h-9 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/80 shadow-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
                  style={{ borderRadius: "var(--radius)" }}><Minus size={15} /></button>
                <button onClick={() => zoomRef.current?.resetView()} aria-label="Reset view"
                  className="w-9 h-9 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/80 shadow-lg flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
                  style={{ borderRadius: "var(--radius)" }}><Navigation2 size={14} /></button>

                {/* ── Radius picker dropdown ── */}
                <div style={{ height: 12 }} />
                <div style={{ position: "relative" }}>
                  <button
                    onClick={() => setRadiusDropdownOpen(o => !o)}
                    title="Search radius"
                    className="w-9 h-9 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/80 shadow-lg flex items-center justify-center transition-colors hover:bg-white dark:hover:bg-zinc-800"
                    style={{
                      borderRadius: "var(--radius)",
                      flexDirection: "column",
                      gap: 1,
                    }}
                  >
                    <span style={{ fontSize: "9px", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-semibold)", color: "var(--foreground)", display: "block", lineHeight: 1 }}>{searchRadiusMiles}</span>
                    <span style={{ fontSize: "7.5px", fontFamily: "var(--font-family-base)", color: "var(--muted-foreground)", display: "block", lineHeight: 1 }}>mi</span>
                  </button>
                  {radiusDropdownOpen && (
                    <div
                      className="absolute right-0 bg-white/98 dark:bg-zinc-900/98 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/80 shadow-xl overflow-hidden"
                      style={{ top: "calc(100% + 4px)", borderRadius: "var(--radius)", minWidth: 64, zIndex: 1000 }}
                    >
                      {[5, 10, 15, 20, 25].map((mi, i) => {
                        const isActive = searchRadiusMiles === mi;
                        return (
                          <button
                            key={mi}
                            onClick={() => { setSearchRadiusMiles(mi); setRadiusDropdownOpen(false); }}
                            className="w-full flex items-center justify-between px-3 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800"
                            style={{
                              height: 32,
                              fontFamily: "var(--font-family-base)",
                              fontSize: "var(--text-body3)",
                              fontWeight: isActive ? "var(--font-weight-semibold)" : "var(--font-weight-regular)",
                              color: isActive ? "var(--foreground)" : "var(--muted-foreground)",
                              borderBottom: i < 4 ? "1px solid var(--border)" : "none",
                              cursor: "pointer",
                            }}
                          >
                            <span>{mi} mi</span>
                            {isActive && <Check size={11} style={{ color: "var(--foreground)", flexShrink: 0 }} />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* ── Mobile map carousel — floats above the sheet, syncs with map pins ── */}
              {carouselOpen && filteredItems.length > 0 && (
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    // Sits just above the top edge of the bottom sheet
                    bottom: `calc(${(1 - sheetFrac) * 100}% + 14px)`,
                    zIndex: 850,
                    opacity: isSheetAtTop ? 0 : 1,
                    pointerEvents: isSheetAtTop ? "none" : "auto",
                    transition: isDraggingSheet
                      ? "none"
                      : "bottom 0.38s cubic-bezier(0.16,1,0.3,1), opacity 0.25s ease",
                  }}
                >
                  <MapListingCarousel
                    items={filteredItems}
                    activeId={carouselActiveId}
                    onActiveChange={id => {
                      setCarouselActiveId(id);
                      setSelectedPinId(id);
                    }}
                    onViewListing={item => {
                      setCarouselOpen(false);
                      setCarouselActiveId(null);
                      setSelectedListing(item);
                      setSelectedPinId(item.id);
                      setRouteLine(null); // clear any plotted directions when viewing a listing from the carousel
                    }}
                    onClose={() => {
                      setCarouselOpen(false);
                      setCarouselActiveId(null);
                      setSelectedPinId(null);
                    }}
                  />
                </div>
              )}

              {/* ── Bottom Sheet ────────────────────────────────────────────
                  Positioned absolutely above the isolated Leaflet map layer.
                  top = sheetFrac*100% (default 70%: map fills top 70%).
                  bottom = 0 (extends to physical container bottom; fixed
                  MobileNav in MainLayout naturally overlays on top via z-50).
                  Scroll content has paddingBottom=57px so last card clears nav.
              ────────────────────────────────────────────────────────────── */}
              <div
                className="absolute left-0 right-0 flex flex-col"
                onWheel={handleSheetWheel}
                style={{
                  top: `${sheetFrac * 100}%`,
                  bottom: 0,
                  borderTopLeftRadius: 24,
                  borderTopRightRadius: 24,
                  backgroundColor: "var(--background, #ffffff)",
                  boxShadow: "0 -8px 36px #0000002e, 0 -1px 4px #00000014",
                  transition: isDraggingSheet ? "none" : "top 0.38s cubic-bezier(0.16,1,0.3,1)",
                  zIndex: 800,
                  overflow: "hidden",
                }}
              >
                {/* ── Drag handle ─── */}
                <div
                  onPointerDown={handleSheetPointerDown}
                  onPointerMove={handleSheetPointerMove}
                  onPointerUp={handleSheetPointerUp}
                  onPointerCancel={handleSheetPointerUp}
                  className="flex-shrink-0 flex flex-col items-center pt-3 pb-1 select-none"
                  style={{ touchAction: "none", cursor: isDraggingSheet ? "grabbing" : "grab" }}
                >
                  <div
                    className="rounded-full"
                    style={{
                      width: 36, height: 4,
                      backgroundColor: "var(--border)",
                      transition: "background-color 0.15s",
                    }}
                  />
                </div>

                {/* ── Scrollable area — headers + listings together ──────────────
                    Headers use position:sticky only when the sheet is fully
                    expanded (isSheetAtTop). Otherwise they scroll with the content
                    so the user sees more map / context when the sheet is partial.
                ─────────────────────────────────────────────────────────────── */}
                <div
                  ref={scrollRef}
                  className="flex-1 overflow-y-auto"
                  style={{
                    minHeight: 0,
                    overflowX: "hidden",
                    overflowY: "auto",
                    contain: "paint",
                    scrollbarWidth: "thin",
                    WebkitOverflowScrolling: "touch",
                    paddingBottom: MOBILE_NAV_H,
                  }}
                >
                  {/* Sticky header — always sticks to top so title + category pills stay visible while scrolling */}
                  {!selectedListing && (
                    <div
                      style={{
                        position: "sticky",
                        top: 0,
                        zIndex: 50,
                        backgroundColor: "var(--background)",
                      }}
                    >
                      {cardListHeader}
                      {layoutPickerRow}
                      {categoryBar}
                    </div>
                  )}

                  {cardListContent}
                </div>
              </div>
            </div>

          </div>
        </div>

      ) : (
        <div style={{ display: "contents" }}>
          {/* Desktop listings column — relative so the inline detail slides within it */}
          <div className="flex flex-col overflow-hidden relative flex-shrink-0"
            style={{ width: listingsWidth, minWidth: LISTINGS_MIN_W, backgroundColor: "var(--background)" }}>
            <div ref={scrollRef} className="flex-1" style={{ overflowY: "auto", minHeight: 0, scrollbarWidth: "none" }}>
              {/* Search bar — scrolls away with content */}
              {!selectedListing && scrollableSearchBar}
              {!selectedListing && (
                <div style={{ position: "sticky", top: 0, zIndex: 600, backgroundColor: "var(--background)" }}>
                  {cardListHeader}
                  {layoutPickerRow}
                  {categoryBar}
                </div>
              )}
              <div>
                {cardListContent}
              </div>
            </div>
            {/* Desktop inline listing detail — slides in from left within this column */}
            {desktopDetailOverlay}

            {/* ── Resize handle — straddles the right border ── */}
            <div
              onPointerDown={handleResizePointerDown}
              onPointerMove={handleResizePointerMove}
              onPointerUp={handleResizePointerUp}
              onPointerCancel={handleResizePointerUp}
              onDoubleClick={() => setListingsWidth(LISTINGS_DEFAULT_W)}
              onMouseEnter={() => setIsHoveringResize(true)}
              onMouseLeave={() => setIsHoveringResize(false)}
              title="Drag to resize · Double-click to reset"
              className="absolute right-0 top-0 bottom-0 flex items-center justify-center"
              style={{
                width: 16,
                zIndex: 900,
                cursor: "col-resize",
                touchAction: "none",
                userSelect: "none",
              }}
            >
              {/* Pill — mirrors the bottom-sheet handlebar, rotated 90° */}
              <div
                style={{
                  position: "relative",
                  width: 4,
                  height: 36,
                  borderRadius: 2,
                  backgroundColor: isDraggingResize
                    ? "var(--foreground)"
                    : isHoveringResize
                    ? "color-mix(in srgb, var(--foreground) 40%, transparent)"
                    : "var(--border)",
                  transition: "background-color 0.15s, transform 0.15s",
                  transform: isDraggingResize
                    ? "scaleX(1.5)"
                    : isHoveringResize
                    ? "scaleX(1.25)"
                    : "scaleX(1)",
                }}
              />
            </div>
          </div>
          {mapSection(false)}
        </div>
      )}

      {/* ── Listing detail — mobile full-screen portal ── */}
      {mobileDetailOverlay}

      {/* ── Sort dropdown portal ── */}
      {sortOpen && createPortal(
        <div ref={sortDropRef} className="fixed bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-xl z-[9999] overflow-hidden"
          style={{ top: sortPos.top, right: typeof window !== "undefined" ? window.innerWidth - sortPos.left : 0, borderRadius: "var(--radius)", minWidth: 180 }}>
          {SORT_OPTIONS.map(opt => (
            <button key={opt.id} onClick={() => { setSelectedSort(opt.id); setSortOpen(false); }}
              className={`w-full text-left px-4 py-2.5 transition-colors ${selectedSort === opt.id ? "bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white" : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"}`}
              style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}>
              {opt.label}
            </button>
          ))}
        </div>,
        document.body
      )}

      {/* ── Subcategory submenu portal ── */}
      {activeSubMenu && categorySubcategories[activeSubMenu] && createPortal(
        <div ref={subMenuRef} onMouseEnter={cancelSubHide} onMouseLeave={startSubHide}
          className="fixed z-[9999] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-xl overflow-hidden"
          style={{ top: subMenuPos.top, left: subMenuPos.left, borderRadius: "var(--radius)", minWidth: 196 }}>
          {categorySubcategories[activeSubMenu].map((sub, idx) => {
            const checked = subFilters[activeSubMenu]?.has(sub.id) ?? false;
            const subs    = categorySubcategories[activeSubMenu];
            return (
              <button key={sub.id} onClick={() => toggleSubFilter(activeSubMenu, sub.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 transition-colors text-left ${checked ? "bg-zinc-50 dark:bg-zinc-800" : "hover:bg-zinc-50 dark:hover:bg-zinc-800"} ${idx === 0 ? "mt-2" : ""} ${idx === subs.length - 1 ? "mb-1" : ""}`}>
                <span className={`flex-shrink-0 w-4 h-4 flex items-center justify-center border transition-colors ${checked ? "bg-zinc-800 dark:bg-zinc-100 border-zinc-800 dark:border-zinc-100" : "border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900"}`}
                  style={{ borderRadius: "4px" }}>
                  {checked && <Check size={11} className="text-white dark:text-zinc-900" strokeWidth={3} />}
                </span>
                <span className="text-zinc-700 dark:text-zinc-300" style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}>
                  {sub.label}
                </span>
              </button>
            );
          })}
          {(subFilters[activeSubMenu]?.size ?? 0) > 0 && (
            <div style={{ display: "contents" }}>
              <div className="mx-3 border-t border-zinc-100 dark:border-zinc-800" />
              <button onClick={() => setSubFilters(prev => ({ ...prev, [activeSubMenu!]: new Set() }))}
                className="w-full flex items-center justify-center px-3 py-2.5 text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
                style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}>
                Clear filters
              </button>
            </div>
          )}
        </div>,
        document.body
      )}

      {/* ── Context menu portal ── */}
      {openMenuItem && (
        <ListingContextMenuPortal item={openMenuItem} pos={menuPos} onClose={() => setOpenMenuItem(null)}
          onRepost={item => { onRepost?.(item); handleToast(`Re-posted "${item.title.slice(0, 40)}"`); }}
          onToast={handleToast} />
      )}

      {/* ── Mobile Search Overlay ── */}
      {/* Rendered via portal so it sits above ALL layers including Leaflet.    */}
      {/* Panel starts at MOBILE_NAV_ROW_H (52px) with pt-4 so the pill input  */}
      {/* lands at exactly 68px from top — same position as the header pill.   */}
      {isSmall && createPortal(
        <AnimatePresence>
          {searchFocused && (
            <div style={{ display: "contents" }}>
              {/* ── Backdrop: starts below the nav row so nav stays tappable ── */}
              <motion.div
                key="search-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed left-0 right-0 bottom-0"
                style={{ top: MOBILE_NAV_ROW_H, zIndex: 9990, backgroundColor: "#00000052" }}
                onClick={() => { setSearchFocused(false); setLocationFocused(false); setShowLocationPanel(false); }}
              />

              {/* ── Overlay panel ── */}
              <motion.div
                key="search-panel"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="fixed left-0 right-0 flex flex-col"
                style={{
                  top: MOBILE_NAV_ROW_H,
                  bottom: MOBILE_NAV_H,
                  backgroundColor: "var(--card)",
                  zIndex: 9991,
                  borderBottomLeftRadius: "var(--radius)",
                  borderBottomRightRadius: "var(--radius)",
                  boxShadow: "0 8px 32px #0000002e",
                  overflow: "hidden",
                }}
              >
                {/* ── Inputs section ── pt-4 = 16px so pill sits at 52+16=68px from top,
                    identical to where the header search pill lives.            */}
                <div
                  className="flex-shrink-0 pb-3"
                  style={{
                    paddingTop: "16px",
                    paddingLeft: "12px",
                    paddingRight: "12px",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  {/* ── Search pill row + Cancel ── */}
                  <div className="flex items-center gap-3" style={{ marginBottom: "10px" }}>
                    {/* Pill — matches header pill exactly */}
                    <div
                      className="flex items-center gap-2.5 flex-1 min-w-0"
                      style={{
                        height: "44px",
                        paddingLeft: "16px",
                        paddingRight: "12px",
                        borderRadius: "999px",
                        border: "1.5px solid var(--border)",
                        backgroundColor: "var(--background)",
                        boxShadow: "0 1px 4px #00000014",
                      }}
                    >
                      <Search size={16} style={{ flexShrink: 0, color: "var(--muted-foreground)", opacity: 0.8 }} />
                      <input
                        type="text"
                        placeholder="Search…"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        onFocus={() => { setLocationFocused(false); setShowLocationPanel(false); }}
                        onKeyDown={e => {
                          if (e.key === "Enter") {
                            setSearchFocused(false);
                            setLocationFocused(false);
                            setShowLocationPanel(false);
                            setTimeout(() => scrollToSelectedPill(selectedCategory), 80);
                          }
                        }}
                        autoFocus={!locationFocused}
                        className="flex-1 bg-transparent outline-none min-w-0"
                        style={{
                          fontSize: "var(--text-body2)",
                          fontFamily: "var(--font-family-base)",
                          color: "var(--foreground)",
                        }}
                      />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery("")}
                          style={{ color: "var(--muted-foreground)", flexShrink: 0, padding: "4px", display: "flex", alignItems: "center" }}
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>

                    {/* ── Cancel link ── */}
                    <a
                      role="button"
                      onClick={() => { setSearchFocused(false); setLocationFocused(false); setShowLocationPanel(false); }}
                      style={{
                        flexShrink: 0,
                        fontFamily: "var(--font-family-base)",
                        fontSize: "var(--text-body2)",
                        fontWeight: "var(--font-weight-medium)",
                        color: "var(--foreground)",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        textDecoration: "none",
                        lineHeight: 1.5,
                      }}
                    >
                      Cancel
                    </a>
                  </div>

                  {/* ── Location row ── */}
                  <div
                    className="flex items-center gap-2.5"
                    style={{
                      height: "44px",
                      paddingLeft: "16px",
                      paddingRight: "12px",
                      borderRadius: "999px",
                      border: "1.5px solid var(--border)",
                      backgroundColor: "var(--background)",
                      cursor: "text",
                    }}
                    onClick={() => { setLocationFocused(true); setShowLocationPanel(true); }}
                  >
                    <MapPin
                      size={16}
                      style={{
                        color: showLocationPanel ? "var(--foreground)" : "var(--muted-foreground)",
                        flexShrink: 0,
                        opacity: showLocationPanel ? 1 : 0.7,
                        transition: "color 120ms",
                      }}
                    />
                    <input
                      type="text"
                      placeholder="Location…"
                      value={selectedLocation}
                      onChange={e => setSelectedLocation(e.target.value)}
                      onFocus={() => { setLocationFocused(true); setShowLocationPanel(true); }}
                      autoFocus={locationFocused}
                      className="flex-1 bg-transparent outline-none min-w-0"
                      style={{
                        fontSize: "var(--text-body2)",
                        fontFamily: "var(--font-family-base)",
                        color: "var(--foreground)",
                      }}
                    />
                    {selectedLocation && selectedLocation !== "Current Location" && (
                      <button
                        onClick={e => { e.stopPropagation(); setSelectedLocation("Current Location"); }}
                        style={{ color: "var(--muted-foreground)", flexShrink: 0, padding: "4px", display: "flex", alignItems: "center" }}
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>
                  </div>

                {/* ── Suggestions: Location list or Category browser ── */}
                {showLocationPanel ? (
                  <div
                    className="flex-1 overflow-y-auto overflow-x-hidden"
                    style={{
                      WebkitOverflowScrolling: "touch" as any,
                      overscrollBehavior: "contain",
                      minHeight: 0,
                    }}
                  >
                    {/* Section label */}
                    <div
                      className="px-4 pt-4 pb-2"
                      style={{
                        fontSize: "var(--text-label)",
                        fontFamily: "var(--font-family-base)",
                        color: "var(--muted-foreground)",
                        fontWeight: "var(--font-weight-medium)",
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                      }}
                    >
                      Nearby areas
                    </div>

                    {/* Use current location */}
                    {(() => {
                      const isCurrentSel = selectedLocation === "Current Location";
                      return (
                        <button
                          onClick={() => setSelectedLocation("Current Location")}
                          className="w-full flex items-center gap-3 px-4 py-3.5 transition-colors active:bg-[var(--muted)]"
                          style={{
                            fontFamily: "var(--font-family-base)",
                            fontSize: "var(--text-body2)",
                            borderBottom: "1px solid var(--border)",
                            color: "var(--foreground)",
                            fontWeight: isCurrentSel ? "var(--font-weight-semibold)" : "var(--font-weight-regular)",
                          }}
                        >
                          <Navigation size={16} style={{ color: isCurrentSel ? "var(--foreground)" : "var(--muted-foreground)", flexShrink: 0 }} />
                          <span className="flex-1 text-left">Use current location</span>
                          {isCurrentSel && <Check size={16} style={{ color: "var(--foreground)", flexShrink: 0 }} />}
                        </button>
                      );
                    })()}

                    {/* Quick locations */}
                    {QUICK_LOCATIONS.map(loc => {
                      const isSelected = selectedLocation === loc.value;
                      return (
                        <button
                          key={loc.value}
                          onClick={() => setSelectedLocation(loc.value)}
                          className="w-full flex items-center gap-3 px-4 py-3.5 transition-colors"
                          style={{
                            fontFamily: "var(--font-family-base)",
                            fontSize: "var(--text-body2)",
                            borderBottom: "1px solid var(--border)",
                            color: "var(--foreground)",
                            fontWeight: isSelected ? "var(--font-weight-semibold)" : "var(--font-weight-regular)",
                          }}
                        >
                          <MapPin size={15} style={{ color: isSelected ? "var(--foreground)" : "var(--muted-foreground)", flexShrink: 0 }} />
                          <span className="flex-1 text-left">{loc.label}</span>
                          {isSelected && (
                            <Check size={16} style={{ color: "var(--foreground)", flexShrink: 0 }} />
                          )}
                        </button>
                      );
                    })}

                    {/* Custom city / zip entry */}
                    <div className="px-4 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
                      <div
                        className="flex items-center gap-2 px-3"
                        style={{
                          height: "42px",
                          borderRadius: "var(--radius)",
                          border: "1px solid var(--border)",
                          backgroundColor: "var(--background)",
                        }}
                      >
                        <Search size={14} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                        <input
                          type="text"
                          placeholder="Enter city or zip code…"
                          value={customLocationInput}
                          onChange={e => setCustomLocationInput(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === "Enter" && customLocationInput.trim()) {
                              setSelectedLocation(customLocationInput.trim());
                              setCustomLocationInput("");
                              // stay on location panel
                            }
                          }}
                          className="flex-1 bg-transparent outline-none"
                          style={{
                            fontSize: "var(--text-body2)",
                            fontFamily: "var(--font-family-base)",
                            color: "var(--foreground)",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* ── Category browser ── */
                  <div
                    className="flex-1 overflow-y-auto overflow-x-hidden"
                    style={{
                      WebkitOverflowScrolling: "touch" as any,
                      overscrollBehavior: "contain",
                      minHeight: 0,
                    }}
                  >
                    {/* Section label */}
                    <div
                      className="px-4 pt-4 pb-2"
                      style={{
                        fontSize: "var(--text-label)",
                        fontFamily: "var(--font-family-base)",
                        color: "var(--muted-foreground)",
                        fontWeight: "var(--font-weight-medium)",
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                      }}
                    >
                      Browse by category
                    </div>

                    {ALL_CATEGORIES.map(cat => {
                      const isActive = selectedCategory === cat.id;
                      const iconMap: Record<string, React.ReactNode> = {
                        all: <List size={17} />,
                        electronics: <Zap size={17} />,
                        instruments: <Music size={17} />,
                        jobs: <Briefcase size={17} />,
                        rentals: <Home size={17} />,
                        tickets: <Ticket size={17} />,
                        wanted: <Bell size={17} />,
                        free: <Gift size={17} />,
                      };
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id as CategoryFilter)}
                          className="w-full flex items-center gap-3 px-4 py-3.5 transition-colors"
                          style={{
                            fontFamily: "var(--font-family-base)",
                            fontSize: "var(--text-body2)",
                            borderBottom: "1px solid var(--border)",
                            color: "var(--foreground)",
                            fontWeight: isActive ? "var(--font-weight-semibold)" : "var(--font-weight-regular)",
                          }}
                        >
                          <span style={{ color: isActive ? "var(--foreground)" : "var(--muted-foreground)", flexShrink: 0, display: "flex" }}>
                            {iconMap[cat.id]}
                          </span>
                          <span className="flex-1 text-left">{cat.label}</span>
                          {isActive && (
                            <Check size={16} style={{ color: "var(--foreground)", flexShrink: 0 }} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}



      {/* ── Toast ── */}
      {toastState && <Toast msg={toastState.msg} type={toastState.type} onDone={() => setToastState(null)} />}
    </div>
  );
}
