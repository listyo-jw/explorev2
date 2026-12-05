import React, { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, MapPin, Zap, BedDouble, Ticket, Briefcase, Sofa, TrendingUp, Clock, Heart, Check, Flag, AlertTriangle, MoreHorizontal } from "lucide-react";
import { createPortal } from "react-dom";
import { ListingPrice } from "./ui/ListingPrice";
import { SellerHoverCard } from "./ui/SellerHoverCard";
import { ListingContextMenuPortal } from "./ui/ListingContextMenu";
import { ListingDiscountBadge } from "./ui/ListingDiscountBadge";
import { useLikedListings } from "../contexts/LikedListingsContext";
import { ALL_LISTINGS, ListingItem } from "./listingsData";
import shopHeroImg from "figma:asset/4c372ab37131314a84c0dd8d2ccd7131f2be9291.png";

interface ShopViewProps {
  onSearch?: (query: string) => void;
  onCardClick?: (item: ListingItem) => void;
  onRepost?: (item: ListingItem) => void;
  onNavigateToExplore?: () => void;
}

const CATEGORIES = [
  { id: "electronics",    label: "Electronics",     icon: Zap,       color: "bg-zinc-600" },
  { id: "rooms-for-rent", label: "Rooms for Rent",  icon: BedDouble, color: "bg-zinc-700" },
  { id: "tickets",        label: "Event Tickets",   icon: Ticket,    color: "bg-zinc-500" },
  { id: "furniture",      label: "Furniture",       icon: Sofa,      color: "bg-zinc-500" },
  { id: "jobs",           label: "Jobs & Gigs", icon: Briefcase, color: "bg-zinc-800" },
];

// ─── Brand data with official logos from company websites ────────────────────
const BRANDS: { name: string; category: string; logo: string; logoBg: string }[] = [
  { name: "Apple",    category: "Electronics", logo: "https://logo.clearbit.com/apple.com",    logoBg: "#f4f4f5" },
  { name: "CB2",      category: "Furniture",   logo: "https://logo.clearbit.com/cb2.com",      logoBg: "#f4f4f5" },
  { name: "Dell",     category: "Electronics", logo: "https://logo.clearbit.com/dell.com",     logoBg: "#f4f4f5" },
  { name: "Google",   category: "Electronics", logo: "https://logo.clearbit.com/google.com",   logoBg: "#f4f4f5" },
  { name: "Samsung",  category: "Electronics", logo: "https://logo.clearbit.com/samsung.com",  logoBg: "#f4f4f5" },
  { name: "Sony",     category: "Electronics", logo: "https://logo.clearbit.com/sony.com",     logoBg: "#f4f4f5" },
  { name: "Wayfair",  category: "Furniture",   logo: "https://logo.clearbit.com/wayfair.com",  logoBg: "#f4f4f5" },
  { name: "West Elm", category: "Furniture",   logo: "https://logo.clearbit.com/westelm.com",  logoBg: "#f4f4f5" },
];

// ─── Mini toast ───────────────────────────────────────────────────────────────
function CardToast({ msg, type, onDone }: { msg: string; type: "success" | "warn" | "danger"; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2800);
    return () => clearTimeout(t);
  }, [msg]);

  const bg = type === "danger" ? "bg-red-600" : type === "warn" ? "bg-amber-500" : "bg-zinc-900";

  return createPortal(
    <div
      className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-[9999] ${bg} text-white px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 pointer-events-none`}
      style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", animation: "toastIn 0.22s cubic-bezier(0.34,1.56,0.64,1)" }}
    >
      {type === "success" && <Check size={13} className="flex-shrink-0" />}
      {type === "warn"    && <Flag size={13} className="flex-shrink-0" />}
      {type === "danger"  && <AlertTriangle size={13} className="flex-shrink-0" />}
      {msg}
    </div>,
    document.body
  );
}

// ─── Brands We Like row ───────────────────────────────────────────────────────
function BrandsWelike({ onNavigateToExplore }: { onNavigateToExplore?: () => void }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);

  const updateScrollState = () => {
    if (scrollRef.current) {
      setCanScrollLeft(scrollRef.current.scrollLeft > 0);
    }
  };

  const scroll = (dir: "left" | "right") => {
    scrollRef.current?.scrollBy({ left: dir === "left" ? -320 : 320, behavior: "smooth" });
    setTimeout(updateScrollState, 350);
  };

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4 px-5">
        <h2 className="text-zinc-900 dark:text-white" style={{ fontSize: "20px", fontFamily: "var(--font-family-base)", fontWeight: 700 }}>
          Brands We Like
        </h2>
        <button onClick={onNavigateToExplore} className="text-zinc-600 dark:text-zinc-400 hover:underline" style={{ fontSize: "14px", fontWeight: 600, fontFamily: "var(--font-family-base)" }}>
          See all
        </button>
      </div>
      <div className="relative group/brandrow">
        {canScrollLeft && (
          <button
            onClick={() => scroll("left")}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-md flex items-center justify-center opacity-0 group-hover/brandrow:opacity-100 transition-opacity"
            style={{ width: 32, height: 32 }}
          >
            <ChevronLeft size={16} className="text-zinc-600 dark:text-zinc-300" />
          </button>
        )}

        <div ref={scrollRef} onScroll={updateScrollState} className="flex gap-4 overflow-x-auto px-5" style={{ scrollbarWidth: "none" }}>
          {BRANDS.map((brand, i) => {
            return (
              <button
                key={i}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex-shrink-0 flex flex-col items-center gap-3 p-6 bg-white dark:bg-zinc-900 border-0 transition-all duration-200 hover:shadow-md"
                style={{
                  width: 140,
                  borderRadius: "var(--border-radius-lg, 12px)",
                }}
              >
                {/* Official logo from brand's website via Clearbit */}
                <div
                  className="w-16 h-16 rounded-xl flex items-center justify-center overflow-hidden"
                  style={{ background: brand.logoBg }}
                >
                  <img
                    src={brand.logo}
                    alt={`${brand.name} logo`}
                    className="w-10 h-10 object-contain"
                    onError={(e) => {
                      // Fallback: show brand initials if logo fails to load
                      const target = e.currentTarget;
                      target.style.display = "none";
                      const fallback = target.nextElementSibling as HTMLElement | null;
                      if (fallback) fallback.style.display = "flex";
                    }}
                  />
                  <span
                    className="items-center justify-center"
                    style={{
                      display: "none",
                      fontSize: "18px",
                      fontWeight: 700,
                      color: "#71717a",
                      fontFamily: "var(--font-family-base)",
                    }}
                  >
                    {brand.name.slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <span
                  className="text-zinc-900 dark:text-white text-center"
                  style={{ fontSize: "14px", fontWeight: 600, fontFamily: "var(--font-family-base)", lineHeight: 1.3 }}
                >
                  {brand.name}
                </span>
                <span
                  className="text-zinc-400 dark:text-zinc-500 text-center"
                  style={{ fontSize: "12px", fontFamily: "var(--font-family-base)" }}
                >
                  {brand.category}
                </span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => scroll("right")}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-md flex items-center justify-center opacity-0 group-hover/brandrow:opacity-100 transition-opacity"
          style={{ width: 32, height: 32 }}
        >
          <ChevronRight size={16} className="text-zinc-600 dark:text-zinc-300" />
        </button>
      </div>
    </div>
  );
}

// ─── Horizontal scrolling carousel ───────────────────────────────────────────
function ListingCarousel({
  title,
  subtitle,
  listings,
  icon: Icon,
  followedUsers,
  onFollowToggle,
  onCardClick,
  onRepost,
  onNavigateToExplore,
}: {
  title: string;
  subtitle?: string;
  listings: ListingItem[];
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  followedUsers: Set<string>;
  onFollowToggle: (username: string) => void;
  onCardClick?: (item: ListingItem) => void;
  onRepost?: (item: ListingItem) => void;
  onNavigateToExplore?: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);

  const updateScrollState = () => {
    if (scrollRef.current) {
      setCanScrollLeft(scrollRef.current.scrollLeft > 0);
    }
  };

  const scroll = (direction: "left" | "right") => {
    scrollRef.current?.scrollBy({ left: direction === "left" ? -280 : 280, behavior: "smooth" });
    setTimeout(updateScrollState, 350);
  };

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4 px-5">
        <div className="flex items-center gap-2">
          {Icon && <Icon size={25} className="text-zinc-700 dark:text-zinc-300" />}
          <div>
            <h2 className="text-zinc-900 dark:text-white" style={{ fontSize: "20px", fontWeight: 700, fontFamily: "var(--font-family-base)" }}>
              {title}
            </h2>
            {subtitle && (
              <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "13px", fontFamily: "var(--font-family-base)" }}>
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <button onClick={onNavigateToExplore} className="text-zinc-600 dark:text-zinc-400 hover:underline" style={{ fontSize: "14px", fontWeight: 600, fontFamily: "var(--font-family-base)" }}>
          See all
        </button>
      </div>

      <div className="relative group/carousel">
        <div
          ref={scrollRef}
          onScroll={updateScrollState}
          className="flex items-stretch gap-4 overflow-x-auto px-5 pb-2 scroll-smooth"
          style={{ scrollbarWidth: "none" }}
        >
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              followedUsers={followedUsers}
              onFollowToggle={onFollowToggle}
              onCardClick={onCardClick}
              onRepost={onRepost}
            />
          ))}
        </div>

        {canScrollLeft && (
          <button
            onClick={() => scroll("left")}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white dark:bg-zinc-800 shadow-lg border border-zinc-200 dark:border-zinc-700 flex items-center justify-center opacity-0 group-hover/carousel:opacity-100 transition-opacity hover:bg-zinc-50 dark:hover:bg-zinc-700"
            aria-label="Scroll left"
          >
            <ChevronLeft size={20} className="text-zinc-700 dark:text-zinc-300" />
          </button>
        )}
        <button
          onClick={() => scroll("right")}
          className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white dark:bg-zinc-800 shadow-lg border border-zinc-200 dark:border-zinc-700 flex items-center justify-center opacity-0 group-hover/carousel:opacity-100 transition-opacity hover:bg-zinc-50 dark:hover:bg-zinc-700"
          aria-label="Scroll right"
        >
          <ChevronRight size={20} className="text-zinc-700 dark:text-zinc-300" />
        </button>
      </div>
    </div>
  );
}

// ─── Image Carousel ──────────────────────────────────────────────────────────
function ImageCarousel({ images, altPrefix }: { images: string[]; altPrefix?: string }) {
  const [current, setCurrent] = useState(0);
  const total = images.length;

  const prev = (e: React.MouseEvent) => { e.stopPropagation(); setCurrent((c) => Math.max(0, c - 1)); };
  const next = (e: React.MouseEvent) => { e.stopPropagation(); setCurrent((c) => Math.min(total - 1, c + 1)); };

  return (
    <div className="relative overflow-hidden bg-zinc-100 dark:bg-zinc-800 group/imgslider" style={{ height: "200px" }}>
      <div
        className="flex h-full transition-transform duration-300 ease-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {images.map((img, i) => (
          <img key={i} src={img}
            alt={altPrefix ? (i === 0 ? altPrefix : `${altPrefix} — photo ${i + 1}`) : ""}
            className="w-full h-full object-cover select-none flex-shrink-0" draggable={false} />
        ))}
      </div>
      {current > 0 && (
        <button
          onClick={prev}
          aria-label="Previous photo"
          className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 flex items-center justify-center text-white opacity-0 group-hover/imgslider:opacity-100 transition-opacity z-10"
          style={{ width: 36, height: 36 }}
        >
          <ChevronLeft size={18} strokeWidth={2.5} aria-hidden="true" />
        </button>
      )}
      {current < total - 1 && (
        <button
          onClick={next}
          aria-label="Next photo"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 flex items-center justify-center text-white opacity-0 group-hover/imgslider:opacity-100 transition-opacity z-10"
          style={{ width: 36, height: 36 }}
        >
          <ChevronRight size={18} strokeWidth={2.5} aria-hidden="true" />
        </button>
      )}
      {total > 1 && (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5 pointer-events-auto z-20">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
              aria-label={`View photo ${i + 1}${i === current ? " (current)" : ""}`}
              className="rounded-full transition-all duration-200 focus:outline-none flex-shrink-0"
              style={{
                width: i === current ? 20 : 6,
                height: 6,
                background: `rgba(255,255,255,${i === current ? 0.95 : 0.3})`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Individual listing card ──────────────────────────────────────────────────
function ListingCard({
  listing,
  followedUsers,
  onFollowToggle,
  onCardClick,
  onRepost,
}: {
  listing: ListingItem;
  followedUsers: Set<string>;
  onFollowToggle: (username: string) => void;
  onCardClick?: (item: ListingItem) => void;
  onRepost?: (item: ListingItem) => void;
}) {
  const { isLiked, toggleLike } = useLikedListings();
  const [toast, setToast] = useState<{ msg: string; type: "success" | "warn" | "danger" } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  const formatDistance = (d: string) => d.replace(/\s*away$/i, "").trim();

  const handleMenuOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuPos({ top: rect.top - 6, left: rect.right + 20 });
    setMenuOpen(true);
  };

  return (
    <div className="flex-shrink-0 w-[260px] flex flex-col">
      <div
        onClick={() => onCardClick?.(listing)}
        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden hover:shadow-lg transition-shadow cursor-pointer flex flex-col flex-1"
        style={{ borderRadius: "var(--border-radius-lg, 12px)" }}
      >
        {/* Image area */}
        <div className="relative flex-shrink-0 group/heartable">
          <ImageCarousel images={listing.images} altPrefix={listing.title} />

          {listing.originalPrice && (
            <ListingDiscountBadge
              originalPrice={listing.originalPrice}
              currentPrice={listing.price}
              className="absolute z-20"
              style={{ top: "16px", left: "16px" }}
            />
          )}

          <button
            onClick={(e) => { e.stopPropagation(); toggleLike(listing.id); }}
            className={`absolute z-20 flex items-center justify-center transition-opacity duration-150 ${
              isLiked(listing.id) ? "opacity-100" : "opacity-0 group-hover/heartable:opacity-100"
            }`}
            style={{ top: "16px", right: "16px" }}
            aria-label={isLiked(listing.id) ? "Unlike listing" : "Save listing"}
          >
            <Heart
              size={20}
              strokeWidth={2}
              aria-hidden="true"
              className={`transition-all duration-150 drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)] ${
                isLiked(listing.id) ? "fill-red-500 text-red-500" : "text-white"
              }`}
            />
          </button>

          {listing.isSponsored && (
            <div
              className="absolute bottom-8 left-2 bg-zinc-400 text-zinc-900 px-2 py-0.5 rounded z-20"
              style={{ fontSize: "10px", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
            >
              SPONSORED
            </div>
          )}
        </div>

        {/* Card body */}
        <div className="p-3 flex flex-col flex-1">
          <ListingPrice price={listing.price} originalPrice={listing.originalPrice} className="mb-2" />

          <p
            className="text-zinc-900 dark:text-white mb-2 line-clamp-2"
            style={{ fontSize: "14px", fontWeight: 600, lineHeight: "1.4", fontFamily: "var(--font-family-base)" }}
          >
            {listing.title}
          </p>

          <p
            className="text-zinc-500 dark:text-zinc-400 mb-3 line-clamp-2"
            style={{ fontSize: "var(--text-body2)", lineHeight: "1.5", fontFamily: "var(--font-family-base)" }}
          >
            {listing.description}
          </p>

          <div className="flex items-center gap-1 text-zinc-400 mb-2" style={{ fontSize: "12px", fontFamily: "var(--font-family-base)" }}>
            <Clock size={16} className="flex-shrink-0" />
            <span>{listing.timeAgo}</span>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 mt-auto">
            <SellerHoverCard item={listing} followedUsers={followedUsers} onFollowToggle={onFollowToggle}>
              <div className="relative flex-shrink-0">
                <img
                  src={listing.avatarUrl}
                  alt={listing.displayName}
                  className="w-10 h-10 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
                />
                <span
                  className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-zinc-900"
                  style={{ backgroundColor: listing.status === "online" ? "#10b981" : "#9ca3af" }}
                />
              </div>
            </SellerHoverCard>
            <SellerHoverCard item={listing} followedUsers={followedUsers} onFollowToggle={onFollowToggle}>
              <div className="flex-1 min-w-0">
                <p className="text-zinc-700 dark:text-zinc-300 truncate cursor-pointer hover:underline" style={{ fontSize: "12px", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-bold)" }}>
                  {listing.displayName}
                </p>
                <p className="text-zinc-400 dark:text-zinc-500 truncate" style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)" }}>
                  {listing.location}
                </p>
              </div>
            </SellerHoverCard>
            <button
              onClick={handleMenuOpen}
              aria-label={`More options for ${listing.title}`}
              className="ml-auto p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex-shrink-0 cursor-pointer rounded-full"
            >
              <MoreHorizontal size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <ListingContextMenuPortal
          item={listing}
          pos={menuPos}
          onClose={() => setMenuOpen(false)}
          onRepost={onRepost}
          onToast={(msg, type) => setToast({ msg, type: type || "success" })}
        />
      )}

      {toast && (
        <CardToast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />
      )}
    </div>
  );
}

// ─── Main ShopView export ────────────────────────────────────────────────────
// Nav ID mapping: "home" → ShopView
export function ShopView({ onSearch, onCardClick, onRepost, onNavigateToExplore }: ShopViewProps) {
  const electronics = ALL_LISTINGS.filter((l) => l.category === "electronics");
  const rentals     = ALL_LISTINGS.filter((l) => l.category === "rentals");
  const tickets     = ALL_LISTINGS.filter((l) => l.category === "tickets");
  const deals       = ALL_LISTINGS
    .filter((l) => l.originalPrice !== undefined && l.originalPrice > l.price)
    .sort((a, b) => (b.originalPrice! - b.price) - (a.originalPrice! - a.price))
    .slice(0, 12);
  const recent      = ALL_LISTINGS.filter((l) => l.timeAgo.includes("h") || l.timeAgo.includes("m")).slice(0, 10);
  const trending    = [...ALL_LISTINGS].sort((a, b) => b.likes - a.likes).slice(0, 10);

  const [followedUsers, setFollowedUsers] = useState<Set<string>>(new Set());
  const onFollowToggle = (username: string) =>
    setFollowedUsers((prev) => {
      const next = new Set(prev);
      next.has(username) ? next.delete(username) : next.add(username);
      return next;
    });

  const heroRef = useRef<HTMLDivElement | null>(null);

  return (
    <div className="h-full overflow-y-auto bg-zinc-50 dark:bg-zinc-950">
      {/* Hero banner */}
      <div
        ref={heroRef}
        className="relative px-5 py-16 mb-6 overflow-hidden"
        style={{
          backgroundImage: `url(${shopHeroImg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          minHeight: "360px",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
        <div className="max-w-6xl mx-auto relative z-10">
          <h1
            className="mb-2 text-white drop-shadow-lg"
            style={{ fontSize: "clamp(28px, 4vw, 36px)", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
          >
            Find your next treasure in Austin
          </h1>
          <p
            className="mb-6 text-white/95 drop-shadow-md"
            style={{ fontSize: "clamp(16px, 2vw, 18px)", fontFamily: "var(--font-family-base)" }}
          >
            Browse thousands of local listings from verified sellers
          </p>
          <div className="flex gap-2 max-w-2xl">
            <input
              type="text"
              placeholder="Search for anything..."
              className="flex-1 px-4 py-3 text-zinc-900 dark:text-white bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-400/50"
              style={{ fontSize: "15px", borderRadius: "var(--border-radius-md, 8px)", fontFamily: "var(--font-family-base)" }}
            />
            <button
              className="px-6 py-3 bg-zinc-800 text-white hover:bg-zinc-700 transition-colors"
              style={{ fontSize: "15px", fontWeight: 600, borderRadius: "var(--border-radius-md, 8px)", fontFamily: "var(--font-family-base)" }}
            >
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Category grid — full width, evenly distributed, max height = listing cover image height */}
      <div className="mb-8">
        <h2
          className="text-zinc-900 dark:text-white mb-4 px-5"
          style={{ fontSize: "20px", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
        >
          Shop by category
        </h2>
        {/* 16px gap between tiles, horizontal padding matches section heading */}
        <div
          className="flex w-full px-5"
          style={{ gap: "16px", maxHeight: "200px" }}
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className="flex flex-col items-center justify-center gap-2 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors group"
              style={{
                flex: "1 1 0",
                minWidth: 0,
                height: "200px",
                borderRadius: "var(--border-radius-lg, 12px)",
                border: "1px solid var(--color-border, #e4e4e7)",
                padding: "16px",
              }}
            >
              <div
                className={`w-12 h-12 rounded-full ${cat.color} flex items-center justify-center group-hover:scale-110 transition-transform`}
              >
                <cat.icon size={24} className="text-white" />
              </div>
              <span
                className="text-zinc-900 dark:text-white text-center px-1"
                style={{ fontSize: "13px", fontWeight: 600, fontFamily: "var(--font-family-base)", lineHeight: 1.3 }}
              >
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Carousels */}
      <ListingCarousel title="Best Deals"            subtitle="Biggest savings from local sellers — sorted by discount"  listings={deals}       icon={Zap}        followedUsers={followedUsers} onFollowToggle={onFollowToggle} onCardClick={onCardClick} onRepost={onRepost} onNavigateToExplore={onNavigateToExplore} />
      <ListingCarousel title="Just Listed"            subtitle="Fresh finds from the last 24 hours"   listings={recent}      icon={Clock}      followedUsers={followedUsers} onFollowToggle={onFollowToggle} onCardClick={onCardClick} onRepost={onRepost} onNavigateToExplore={onNavigateToExplore} />

      <BrandsWelike onNavigateToExplore={onNavigateToExplore} />

      <ListingCarousel title="Trending in Austin"     subtitle="Most popular items right now"         listings={trending}    icon={TrendingUp} followedUsers={followedUsers} onFollowToggle={onFollowToggle} onCardClick={onCardClick} onRepost={onRepost} onNavigateToExplore={onNavigateToExplore} />
      <ListingCarousel title="Popular in Electronics" subtitle="Laptops, phones, cameras & more"      listings={electronics} icon={Zap}        followedUsers={followedUsers} onFollowToggle={onFollowToggle} onCardClick={onCardClick} onRepost={onRepost} onNavigateToExplore={onNavigateToExplore} />
      <ListingCarousel title="Rooms for Rent"         subtitle="Find your next place in Austin"       listings={rentals}     icon={BedDouble}  followedUsers={followedUsers} onFollowToggle={onFollowToggle} onCardClick={onCardClick} onRepost={onRepost} onNavigateToExplore={onNavigateToExplore} />
      <ListingCarousel title="Event Tickets"          subtitle="Concerts, festivals & live music"     listings={tickets}     icon={Ticket}     followedUsers={followedUsers} onFollowToggle={onFollowToggle} onCardClick={onCardClick} onRepost={onRepost} onNavigateToExplore={onNavigateToExplore} />

      <div className="h-8" />
    </div>
  );
}