import {
  X, ArrowLeft, MessageCircle, MoreHorizontal,
  ChevronLeft, ChevronRight,
  Check, Flag, AlertTriangle,
  Repeat2, Link2, Mail, Info, MapPin, Clock,
  MessagesSquare, Phone, Navigation,
} from "lucide-react";
import type { ListingItem } from "./listingsData";
import { getPrivacyLocation } from "./listingsData";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { ListingContextMenuPortal } from "./ui/ListingContextMenu";
import { ListingHeartButton } from "./ui/ListingHeartButton";
import { useLikedListings } from "../contexts/LikedListingsContext";
import { SellerHoverCard } from "./ui/SellerHoverCard";
import { ListingPrice } from "./ui/ListingPrice";
import { ALL_LISTINGS } from "./listingsData";
import pickupPaymentImg from "figma:asset/1572f3878702b47917f5e779f2c864fc03045567.png";

// ─── Expand / fullscreen cursor (two outward-facing diagonal arrows) ───────────
const EXPAND_CURSOR = (() => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" stroke="rgba(0,0,0,0.65)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 11 11, zoom-in`;
})();

// ─── Custom Pickup & Payment Icon ────────────────────────────────────────────
function PickupPaymentIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <img
      src={pickupPaymentImg}
      alt="Pickup & Payment"
      className={className}
      style={{ width: size, height: size, objectFit: "contain", display: "inline-block", flexShrink: 0 }}
    />
  );
}

// ─── Fullscreen Lightbox (Facebook Marketplace–style two-column layout) ──────
interface FullscreenLightboxProps {
  listing: ListingItem;
  startIndex: number;
  onClose: () => void;
  onOpenDM?: (
    username: string, displayName: string, avatarUrl: string, isLive: boolean,
    listingTitle?: string,
    listingContext?: { itemId: string; price: number; imageUrl: string },
    initialMessage?: string
  ) => void;
  onRepost?: (item: ListingItem) => void;
  onToast: (msg: string, type?: "success" | "warn" | "danger") => void;
  followedUsers: Set<string>;
  onFollowToggle: (username: string) => void;
  /** Called when user taps Get Directions — closes lightbox then triggers route. */
  onGetDirections?: (listing: ListingItem) => void;
}

function FullscreenLightbox({
  listing,
  startIndex,
  onClose,
  onOpenDM,
  onRepost,
  onToast,
  followedUsers,
  onFollowToggle,
  onGetDirections,
}: FullscreenLightboxProps) {
  const images = listing.images;
  const [idx, setIdx] = useState(startIndex);
  const total = images.length;
  const [panelMsg, setPanelMsg] = useState("");
  const [panelDescExpanded, setPanelDescExpanded] = useState(false);
  const [panelPickupExpanded, setPanelPickupExpanded] = useState(false);
  const [showPanelShareModal, setShowPanelShareModal] = useState(false);

  const discountPct = listing.originalPrice
    ? Math.round((1 - listing.price / listing.originalPrice) * 100)
    : null;
  const pickupPaymentText = [listing.pickupDetails, listing.paymentDetails].filter(Boolean).join(" ");
  const getShortName = (name: string) => {
    const p = name.trim().split(" ");
    return p.length === 1 ? p[0] : `${p[0]} ${p[p.length - 1][0]}.`;
  };

  const prev = useCallback(() => setIdx(i => Math.max(0, i - 1)), []);
  const next = useCallback(() => setIdx(i => Math.min(total - 1, i + 1)), [total]);

  // Keyboard nav
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape")     onClose();
      if (e.key === "ArrowLeft")  prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, prev, next]);

  // Touch / swipe on left panel
  const touchStartX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd   = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) dx < 0 ? next() : prev();
    touchStartX.current = null;
  };

  const handlePanelSend = () => {
    if (!panelMsg.trim()) return;
    onOpenDM?.(
      listing.username, listing.displayName, listing.avatarUrl,
      listing.status === "online", listing.title,
      { itemId: listing.id, price: listing.price, imageUrl: images[0] },
      panelMsg
    );
    setPanelMsg("");
    // Close the lightbox so the FloatingChat messenger appears cleanly in the
    // foreground — matching the behaviour of sending from the regular detail panel.
    onClose();
  };

  const shareButtons = [
    { label: "Copy link", icon: <Link2 size={18} />, onClick: async () => { try { await navigator.clipboard.writeText(window.location.href); onToast("Link copied!"); } catch { onToast("Couldn't copy", "warn" as const); } } },
    { label: "Email",     icon: <Mail size={18} />,  onClick: () => { window.open(`mailto:?subject=${encodeURIComponent(listing.title)}&body=${encodeURIComponent(window.location.href)}`); } },
    { label: "Re-post",   icon: <Repeat2 size={18} />, onClick: () => { onRepost?.(listing); onToast("Re-posted!"); } },
    { label: "More",      icon: <MoreHorizontal size={18} />, onClick: () => setShowPanelShareModal(true) },
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex flex-row"
      style={{ background: "#0f0f0f", fontFamily: "var(--font-family-base)" }}
    >
      {/* ═══════════════════════════════════════════════════════
          LEFT — dark image panel with carousel
      ═══════════════════════════════════════════════════════ */}
      <div
        className="flex-1 relative flex flex-col overflow-hidden"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Close + counter top bar */}
        <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-5 pt-5 pb-4 pointer-events-none">
          <button
            onClick={onClose}
            className="pointer-events-auto w-10 h-10 flex items-center justify-center rounded-full bg-black/50 hover:bg-black/75 text-white transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
          {total > 1 && (
            <span
              className="pointer-events-none px-3 py-1 rounded-full text-white/90"
              style={{ fontSize: "var(--text-body3)", background: "rgba(0,0,0,0.52)", fontFamily: "var(--font-family-base)" }}
            >
              {idx + 1} / {total}
            </span>
          )}
        </div>

        {/* Main image — centred, contain, maximised */}
        <div className="flex-1 flex items-center justify-center" style={{ padding: "68px 48px 8px" }}>
          <img
            key={idx}
            src={images[idx]}
            alt={listing.title}
            draggable={false}
            className="select-none w-full h-full"
            style={{ objectFit: "contain", borderRadius: "var(--radius)", display: "block" }}
          />
        </div>

        {/* Prev / Next arrows */}
        {idx > 0 && (
          <button
            onClick={prev}
            className="absolute left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 flex items-center justify-center text-white transition-colors z-10"
            aria-label="Previous"
          >
            <ChevronLeft size={22} strokeWidth={2.5} />
          </button>
        )}
        {idx < total - 1 && (
          <button
            onClick={next}
            className="absolute right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 flex items-center justify-center text-white transition-colors z-10"
            aria-label="Next"
          >
            <ChevronRight size={22} strokeWidth={2.5} />
          </button>
        )}

        {/* Bottom: dots + thumbnails */}
        <div className="flex-shrink-0 pb-7 pt-3 flex flex-col items-center gap-4">
          {total > 1 && (
            <div className="flex justify-center items-center gap-1.5 flex-wrap px-8">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIdx(i)}
                  className="rounded-full transition-all duration-200 focus:outline-none flex-shrink-0"
                  style={{
                    width:      i === idx ? 20 : 6,
                    height:     6,
                    background: `rgba(255,255,255,${i === idx ? 0.95 : 0.28})`,
                  }}
                  aria-label={`Image ${i + 1}`}
                />
              ))}
            </div>
          )}
          {total > 1 && (
            <div className="flex justify-center gap-2 px-6 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setIdx(i)}
                  aria-label={`${i === idx ? "Current photo" : `Photo ${i + 1}`} of ${listing.title}`}
                  aria-pressed={i === idx}
                  className="flex-shrink-0 transition-all duration-150"
                  style={{
                    width: 58, height: 58,
                    borderRadius: "var(--radius-sm)",
                    outline: i === idx ? "2.5px solid rgba(255,255,255,0.9)" : "2px solid rgba(255,255,255,0.18)",
                    outlineOffset: i === idx ? "2px" : "0",
                    overflow: "hidden",
                    opacity: i === idx ? 1 : 0.5,
                  }}
                >
                  <img src={img} alt="" draggable={false} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ════════════════════════════════════════════════��══════
          RIGHT — white detail panel
      ═══════════════════════════════════════════════════════ */}
      <div
        className="flex-shrink-0 flex flex-col bg-white dark:bg-zinc-950"
        style={{ width: 400, borderLeft: "1px solid rgba(255,255,255,0.07)" }}
        onClick={e => e.stopPropagation()}
      >

        {/* Sticky header */}
        <div
          className="flex-shrink-0 flex items-center justify-between px-5 border-b border-zinc-100 dark:border-zinc-800"
          style={{ minHeight: 72, paddingTop: 14, paddingBottom: 14 }}
        >
          <div className="flex items-center gap-3 min-w-0">
            {/* Enlarged avatar with live status dot */}
            <div className="relative flex-shrink-0">
              <img
                src={listing.avatarUrl}
                alt={listing.displayName}
                className="w-10 h-10 rounded-full object-cover"
              />
              {listing.status === "online" && (
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-zinc-950" />
              )}
            </div>
            <div className="min-w-0">
              <span
                className="block text-zinc-800 dark:text-zinc-100 truncate"
                style={{ fontSize: "var(--text-body2)", fontWeight: 600, fontFamily: "var(--font-family-base)" }}
              >
                {listing.displayName}
              </span>
              <span
                className="block text-zinc-400 dark:text-zinc-500 truncate"
                style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", marginBottom: "var(--space-2)" }}
              >
                Listed {listing.timeAgo}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 dark:text-zinc-500 transition-colors ml-3"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>

          {/* Price + Title */}
          <div className="px-5 pt-5 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-baseline gap-2 mb-2.5">
              <span
                style={{ fontSize: "var(--text-h5)", fontWeight: 800, color: "#16a34a", fontFamily: "var(--font-family-base)" }}
              >
                ${listing.price.toLocaleString()}
              </span>
              {listing.originalPrice && (
                <span
                  className="text-zinc-400 dark:text-zinc-600 line-through"
                  style={{ fontSize: "var(--text-body1)", fontFamily: "var(--font-family-base)" }}
                >
                  ${listing.originalPrice.toLocaleString()}
                </span>
              )}
              {discountPct && (
                <span
                  className="bg-red-500 text-white px-2 py-0.5"
                  style={{ fontSize: "var(--text-body3)", fontWeight: 700, fontFamily: "var(--font-family-base)", borderRadius: "var(--radius-sm)" }}
                >
                  {discountPct}% OFF
                </span>
              )}
            </div>
            <h1
              className="text-zinc-900 dark:text-zinc-100"
              style={{ fontSize: "var(--text-body1)", fontWeight: 700, lineHeight: 1.35, fontFamily: "var(--font-family-base)" }}
            >
              {listing.title}
            </h1>
            <div
              className="flex items-center gap-1 mt-2 text-zinc-500 dark:text-zinc-400"
              style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)" }}
            >
              <MapPin size={11} className="flex-shrink-0" />
              {listing.location} · {listing.timeAgo}
            </div>
          </div>

          {/* Message input */}
          <div className="px-5 pt-4 pb-5 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-1.5 mb-3">
              <MessagesSquare size={15} className="text-zinc-700 dark:text-zinc-300 flex-shrink-0" strokeWidth={2.25} />
              <h2
                className="text-zinc-900 dark:text-zinc-100"
                style={{ fontSize: "var(--text-body2)", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
              >
                Message {getShortName(listing.displayName)}
              </h2>
            </div>
            <textarea
              value={panelMsg}
              onChange={e => setPanelMsg(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handlePanelSend(); }
              }}
              placeholder={`Hi ${listing.displayName.trim().split(" ")[0]}, is this available?`}
              className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 border border-zinc-200 dark:border-zinc-800 outline-none resize-none mb-3 transition-colors focus:border-zinc-400 dark:focus:border-zinc-600"
              style={{ borderRadius: "var(--radius)", fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", minHeight: 84 }}
            />
            <button
              onClick={handlePanelSend}
              disabled={!panelMsg.trim()}
              className="w-full py-2.5 transition-colors flex items-center justify-center gap-1 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700"
              style={{
                borderRadius: "var(--radius)",
                fontSize: "var(--text-body2)",
                fontFamily: "var(--font-family-base)",
                fontWeight: "var(--font-weight-bold)",
                color: "var(--foreground)",
              }}
            >
              <MessageCircle size={16} />
              Send Message
            </button>
          </div>

          {/* Description */}
          <div className="px-5 pt-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            <h2
              className="text-zinc-900 dark:text-zinc-100 mb-2"
              style={{ fontSize: "var(--text-body2)", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
            >
              Description
            </h2>
            <ExpandableText
              text={listing.description}
              expanded={panelDescExpanded}
              onExpand={() => setPanelDescExpanded(true)}
            />
          </div>

          {/* Product Details */}
          <div className="px-5 pt-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            <h2
              className="text-zinc-900 dark:text-zinc-100 mb-3"
              style={{ fontSize: "var(--text-body2)", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
            >
              Product Details
            </h2>
            <div className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800">
              {listing.brand && (
                <div className="flex justify-between items-center py-2">
                  <span className="text-zinc-700 dark:text-zinc-300" style={{ fontSize: "var(--text-body2)", fontWeight: 500, fontFamily: "var(--font-family-base)" }}>Brand</span>
                  <span className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}>{listing.brand}</span>
                </div>
              )}
              {listing.model && (
                <div className="flex justify-between items-center py-2">
                  <span className="text-zinc-700 dark:text-zinc-300" style={{ fontSize: "var(--text-body2)", fontWeight: 500, fontFamily: "var(--font-family-base)" }}>Model</span>
                  <span className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}>{listing.model}</span>
                </div>
              )}
              <div className="flex justify-between items-center py-2">
                <span className="text-zinc-700 dark:text-zinc-300 flex items-center" style={{ fontSize: "var(--text-body2)", fontWeight: 500, fontFamily: "var(--font-family-base)" }}>
                  Condition <ConditionTooltip />
                </span>
                <span className="text-zinc-500 dark:text-zinc-400 capitalize" style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}>{listing.condition}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-zinc-700 dark:text-zinc-300" style={{ fontSize: "var(--text-body2)", fontWeight: 500, fontFamily: "var(--font-family-base)" }}>Firm on price</span>
                <span className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}>Yes</span>
              </div>
              {[
                { label: "Type",     value: listing.displayCategory },
                { label: "Location", value: listing.location },
                { label: "Listed",   value: listing.timeAgo },
              ].map(row => (
                <div key={row.label} className="flex justify-between items-center py-2">
                  <span className="text-zinc-700 dark:text-zinc-300" style={{ fontSize: "var(--text-body2)", fontWeight: 500, fontFamily: "var(--font-family-base)" }}>{row.label}</span>
                  <span className="text-zinc-500 dark:text-zinc-400 text-right max-w-[55%] truncate" style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pickup & Payment */}
          {pickupPaymentText && (
            <div className="px-5 pt-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-1.5 mb-2">
                <PickupPaymentIcon size={15} />
                <h2
                  className="text-zinc-900 dark:text-zinc-100"
                  style={{ fontSize: "var(--text-body2)", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
                >
                  Pickup & Payment
                </h2>
              </div>
              <ExpandableText
                text={pickupPaymentText}
                expanded={panelPickupExpanded}
                onExpand={() => setPanelPickupExpanded(true)}
              />
            </div>
          )}

          {/* Share row */}
          <div className="px-5 pt-4 pb-8">
            <h2
              className="text-zinc-900 dark:text-zinc-100 mb-4"
              style={{ fontSize: "var(--text-body2)", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
            >
              Share listing
            </h2>
            <div className="flex items-start gap-3">
              {shareButtons.map(btn => (
                <button
                  key={btn.label}
                  onClick={btn.onClick}
                  className="flex flex-col items-center gap-1.5 group flex-1 min-w-0"
                >
                  <div className="w-12 h-12 flex items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 group-hover:bg-zinc-100 dark:group-hover:bg-zinc-700 transition-colors">
                    {btn.icon}
                  </div>
                  <span
                    className="text-zinc-500 dark:text-zinc-400 text-center leading-tight"
                    style={{ fontSize: "var(--text-overline)", fontFamily: "var(--font-family-base)" }}
                  >
                    {btn.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

        </div>
        {/* end scrollable body */}
      </div>
      {/* end right panel */}

      {/* Share modal (panel "More" button) */}
      {showPanelShareModal && (
        <ShareModal
          listing={listing}
          onClose={() => setShowPanelShareModal(false)}
          onRepost={onRepost}
          onToast={onToast}
        />
      )}
    </div>,
    document.body
  );
}

// ─── Share Listing Row ──────────────────────────��─────────────────────────────
function XLogoIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.741l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953h-1.514c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

function RedditIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z" />
    </svg>
  );
}

// ─── Share Modal ──────────────────────────────────────────────────────────────
interface ShareModalProps {
  listing: ListingItem;
  onClose: () => void;
  onRepost?: (item: ListingItem) => void;
  onToast: (msg: string, type?: "success" | "warn" | "danger") => void;
}

function ShareModal({ listing, onClose, onRepost, onToast }: ShareModalProps) {
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareText = listing.title;

  // Detect if user is on mobile
  const isMobile = typeof window !== "undefined" && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  const handleCopyLink = async () => {
    try {
      // Modern Clipboard API (preferred)
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
        onToast("Link copied!");
        onClose();
      } else {
        // Fallback for older browsers or non-secure contexts
        const textArea = document.createElement("textarea");
        textArea.value = shareUrl;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
          document.execCommand('copy');
          onToast("Link copied!");
          onClose();
        } catch (err) {
          onToast("Couldn't copy link", "warn");
        }
        textArea.remove();
      }
    } catch (err) {
      onToast("Couldn't copy link", "warn");
    }
  };

  const handleFacebook = () => {
    // Facebook Share Dialog - works on all platforms
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(fbUrl, "_blank", "width=600,height=400,noopener,noreferrer");
    onClose();
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(`${shareText}\n${shareUrl}`);
    let whatsappUrl: string;
    
    if (isMobile) {
      // Mobile: use whatsapp:// protocol
      whatsappUrl = `whatsapp://send?text=${text}`;
    } else {
      // Desktop: use web.whatsapp.com
      whatsappUrl = `https://web.whatsapp.com/send?text=${text}`;
    }
    
    window.open(whatsappUrl, "_blank");
    onClose();
  };

  const handleX = () => {
    // X/Twitter Intent URL - official sharing method
    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(xUrl, "_blank", "width=600,height=400,noopener,noreferrer");
    onClose();
  };

  const handleMessages = () => {
    // SMS protocol - works cross-platform
    const body = encodeURIComponent(`Check out this listing: ${shareText} - ${shareUrl}`);
    
    if (isMobile) {
      // Mobile: direct SMS
      window.location.href = `sms:?&body=${body}`;
    } else {
      // Desktop: try SMS if available, otherwise copy link
      try {
        window.location.href = `sms:?&body=${body}`;
      } catch {
        handleCopyLink();
      }
    }
    onClose();
  };

  const handleEmail = () => {
    // Mailto protocol - universal email sharing
    const subject = encodeURIComponent(shareText);
    const body = encodeURIComponent(`Check out this listing:\n\n${shareText}\n\n${shareUrl}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    onClose();
  };

  const handleReddit = () => {
    // Reddit Submit URL
    const redditUrl = `https://www.reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(shareText)}`;
    window.open(redditUrl, "_blank", "width=800,height=600,noopener,noreferrer");
    onClose();
  };

  const handleRepost = () => {
    onRepost?.(listing);
    onToast("Re-posted!");
    onClose();
  };

  // Two rows matching the design — large coloured circles + smaller outlined circles
  const primaryOptions = [
    { label: "Facebook", icon: <FacebookIcon size={24} />, bg: "#1877F2", color: "#ffffff", onClick: handleFacebook },
    { label: "WhatsApp", icon: <WhatsAppIcon size={24} />, bg: "#25D366", color: "#ffffff", onClick: handleWhatsApp },
    { label: "X",        icon: <XLogoIcon size={22} />,    bg: "#000000", color: "#ffffff", onClick: handleX },
  ];

  const secondaryOptions = [
    { label: "Copy link", icon: <Link2 size={20} />,   onClick: handleCopyLink },
    { label: "Email",     icon: <Mail size={20} />,    onClick: handleEmail },
    { label: "Repost",    icon: <Repeat2 size={20} />, onClick: handleRepost },
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[99998] flex items-center justify-center"
      onClick={onClose}
      style={{ background: "rgba(0,0,0,0.5)", fontFamily: "var(--font-family-base)" }}
    >
      <div
        className="bg-white dark:bg-zinc-900 w-full mx-4 overflow-hidden shadow-2xl"
        style={{ borderRadius: "var(--radius-lg, 16px)", maxWidth: 480 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4">
          <h3
            className="text-zinc-900 dark:text-zinc-100"
            style={{ fontSize: "var(--text-body1)", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
          >
            Share this listing
          </h3>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 dark:text-zinc-500 transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* ── Post preview card ── */}
        <div className="mx-5 mb-5">
          <div
            className="flex gap-3 p-4 border border-zinc-200 dark:border-zinc-700"
            style={{ borderRadius: "var(--radius, 12px)" }}
          >
            {/* Left: text + meta */}
            <div className="flex-1 min-w-0 flex flex-col gap-2">
              <p
                className="text-zinc-800 dark:text-zinc-100 leading-snug line-clamp-3"
                style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}
              >
                {listing.title}{listing.description ? `. ${listing.description}` : ""}
              </p>

              {/* Seller avatar + name + city — avatar w-8 h-8 matches homepage cards */}
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full flex-shrink-0 overflow-hidden bg-zinc-200 dark:bg-zinc-700">
                  <img
                    src={listing.avatarUrl}
                    alt={listing.displayName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <span
                    className="text-zinc-700 dark:text-zinc-300 truncate"
                    style={{ fontSize: "14px", fontWeight: 600, fontFamily: "var(--font-family-base)" }}
                  >
                    {listing.displayName}
                  </span>
                  <span
                    className="text-zinc-400 dark:text-zinc-500 flex items-center gap-0.5 truncate"
                    style={{ fontSize: "12px", fontFamily: "var(--font-family-base)" }}
                  >
                    <MapPin size={11} className="flex-shrink-0" />
                    {listing.location}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: listing image */}
            <div
              className="flex-shrink-0 bg-zinc-100 dark:bg-zinc-800 overflow-hidden"
              style={{ width: 72, height: 72, borderRadius: "var(--radius-sm, 8px)" }}
            >
              <img
                src={listing.images[0]}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* ── Primary row: large coloured circles (Facebook, WhatsApp, X) ── */}
        <div className="flex items-start gap-6 px-5 pb-5">
          {primaryOptions.map((opt) => (
            <button
              key={opt.label}
              onClick={opt.onClick}
              className="flex flex-col items-center gap-2 group"
            >
              <div
                className="w-14 h-14 flex items-center justify-center rounded-full transition-all group-hover:opacity-85 group-hover:scale-105 active:scale-95"
                style={{ background: opt.bg, color: opt.color }}
              >
                {opt.icon}
              </div>
              <span
                className="text-zinc-600 dark:text-zinc-400"
                style={{ fontSize: "var(--text-body3, 12px)", fontFamily: "var(--font-family-base)" }}
              >
                {opt.label}
              </span>
            </button>
          ))}
        </div>

        {/* ── Secondary row: smaller outlined circles (Copy link, Email, Repost, …) ── */}
        <div className="flex items-start gap-6 px-5 pb-6 pt-1">
          {secondaryOptions.map((opt) => (
            <button
              key={opt.label}
              onClick={opt.onClick}
              className="flex flex-col items-center gap-2 group"
            >
              <div
                className="w-12 h-12 flex items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-all group-hover:bg-zinc-50 dark:group-hover:bg-zinc-700 group-hover:scale-105 active:scale-95"
              >
                {opt.icon}
              </div>
              <span
                className="text-zinc-600 dark:text-zinc-400"
                style={{ fontSize: "var(--text-body3, 12px)", fontFamily: "var(--font-family-base)", fontWeight: 700 }}
              >
                {opt.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}

interface ShareListingRowProps {
  listing: ListingItem;
  onRepost?: (item: ListingItem) => void;
  onToast: (msg: string, type?: "success" | "warn" | "danger") => void;
}

function ShareListingRow({ listing, onRepost, onToast }: ShareListingRowProps) {
  const [showShareModal, setShowShareModal] = useState(false);
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl).then(
      () => onToast("Link copied!"),
      () => onToast("Couldn't copy link", "warn")
    );
  };

  const handleEmail = () => {
    window.open(
      `mailto:?subject=${encodeURIComponent(listing.title)}&body=${encodeURIComponent(shareUrl)}`,
      "_self"
    );
  };

  const handleX = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(listing.title)}&url=${encodeURIComponent(shareUrl)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleMessages = () => {
    const smsUrl = `sms:?&body=${encodeURIComponent(`Check out this listing: ${listing.title} - ${shareUrl}`)}`;
    window.location.href = smsUrl;
  };

  const buttons: {
    label: string;
    icon: React.ReactNode;
    bg: string;
    color: string;
    onClick: () => void;
  }[] = [
    {
      label: "Re-post",
      icon: <Repeat2 size={20} />,
      bg: "var(--color-surface-secondary, #f4f4f5)",
      color: "var(--color-text-primary, #18181b)",
      onClick: () => {
        onRepost?.(listing);
        onToast("Re-posted!");
      },
    },
    {
      label: "Copy link",
      icon: <Link2 size={20} />,
      bg: "var(--color-surface-secondary, #f4f4f5)",
      color: "var(--color-text-primary, #18181b)",
      onClick: handleCopyLink,
    },
    {
      label: "Email",
      icon: <Mail size={20} />,
      bg: "var(--color-surface-secondary, #f4f4f5)",
      color: "var(--color-text-primary, #18181b)",
      onClick: handleEmail,
    },
    {
      label: "Messages",
      icon: <MessageCircle size={20} />,
      bg: "#34C759",
      color: "#ffffff",
      onClick: handleMessages,
    },
    {
      label: "X",
      icon: <XLogoIcon size={18} />,
      bg: "#000000",
      color: "#ffffff",
      onClick: handleX,
    },
    {
      label: "More",
      icon: <MoreHorizontal size={20} />,
      bg: "var(--color-surface-secondary, #f4f4f5)",
      color: "var(--color-text-primary, #18181b)",
      onClick: () => setShowShareModal(true),
    },
  ];

  return (
    <div style={{ display: "contents" }}>
      <div
        className="mb-6 px-3 pt-1 pb-2"
        style={{ borderTop: "1px solid var(--color-border, #e4e4e7)" }}
      >
        <h2
          className="mb-4 mt-4 text-zinc-900 dark:text-zinc-100"
          style={{ fontSize: "var(--text-body1)", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
        >
          Share listing
        </h2>
        <div className="flex gap-4 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          {buttons.map(btn => {
            const isGreyButton = btn.bg.includes('var(--color-surface-secondary');
            
            return (
              <button
                key={btn.label}
                onClick={btn.onClick}
                className="flex flex-col items-center gap-2 flex-shrink-0 group"
                style={{ minWidth: 56 }}
              >
                {/* Circle icon */}
                <div
                  className={`w-14 h-14 flex items-center justify-center rounded-full transition-all active:scale-95 ${
                    isGreyButton 
                      ? 'group-hover:bg-zinc-200 dark:group-hover:bg-zinc-700' 
                      : 'group-hover:opacity-80'
                  }`}
                  style={{ background: btn.bg, color: btn.color }}
                >
                  {btn.icon}
                </div>
                {/* Label */}
                <span
                  className="text-zinc-500 dark:text-zinc-400 text-center leading-tight"
                  style={{ fontSize: "var(--text-body3, 11px)", fontFamily: "var(--font-family-base)" }}
                >
                  {btn.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {showShareModal && (
        <ShareModal
          listing={listing}
          onClose={() => setShowShareModal(false)}
          onRepost={onRepost}
          onToast={onToast}
        />
      )}
    </div>
  );
}

// ─── Condition Tooltip ─────────────────────────────────────────────────────────
const CONDITION_DEFS = [
  {
    label: "New",
    desc: "Brand-new, unused and unopened in original packaging — same as you'd find in a retail store. Seller's listing has full details.",
  },
  {
    label: "Open box",
    desc: "Excellent condition with no wear. May be missing original packaging or not sealed, but includes all original accessories. May be a factory second.",
  },
  {
    label: "Used",
    desc: "Previously used with possible signs of cosmetic wear, but fully operational. May be a floor model or store return.",
  },
  {
    label: "For parts or not working",
    desc: "Does not function as intended. May be defective, require repair, or be missing essential components.",
  },
];

function ConditionTooltip() {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<"above" | "below">("above");
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const ref    = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate position
  const calculatePosition = () => {
    if (!btnRef.current) return;
    
    const rect = btnRef.current.getBoundingClientRect();
    const tooltipWidth = 280;
    const tooltipHeight = 260;
    const gap = 8; // Reduced gap to bring it closer
    const viewportPadding = 16;
    
    // Determine vertical placement
    const shouldPlaceAbove = rect.top >= tooltipHeight + gap + viewportPadding;
    setPlacement(shouldPlaceAbove ? "above" : "below");
    
    // Position tooltip 12px to the right of the info icon's right edge
    let left = rect.right + 12;
    
    // Prevent going off right edge
    if (left + tooltipWidth > window.innerWidth - viewportPadding) {
      left = window.innerWidth - tooltipWidth - viewportPadding;
    }

    // Prevent going off left edge
    if (left < viewportPadding) {
      left = viewportPadding;
    }
    
    // Vertically centre the tooltip on the icon
    const iconCenterY = rect.top + rect.height / 2;
    const top = shouldPlaceAbove
      ? iconCenterY - tooltipHeight + 20
      : iconCenterY - 20;
    
    setPosition({ top, left });
  };

  // Open on hover or click
  const handleOpen = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    if (!open) {
      calculatePosition();
    }
    setOpen(true);
  };

  // Close with delay on mouse leave
  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setOpen(false);
    }, 200); // Small delay so user can move to tooltip
  };

  // Cancel close if hovering back
  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  };

  // Toggle on click
  const handleToggle = () => {
    if (!open) {
      calculatePosition();
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      const clickedButton = btnRef.current?.contains(target);
      const clickedTooltip = ref.current?.contains(target);
      if (!clickedButton && !clickedTooltip) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  const isAbove = placement === "above";

  return (
    <div style={{ display: "contents" }}>
      <button
        ref={btnRef}
        type="button"
        onClick={handleToggle}
        onMouseEnter={handleOpen}
        onMouseLeave={handleMouseLeave}
        className="ml-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors focus:outline-none"
        aria-label="Condition guide"
      >
        <Info size={14} />
      </button>
      {open && btnRef.current && createPortal(
        <div
          ref={ref}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="fixed z-[9999] bg-white dark:bg-zinc-900 shadow-xl border border-zinc-200 dark:border-zinc-700 p-4"
          style={{
            top: `${position.top}px`,
            left: `${position.left}px`,
            width: 280,
            borderRadius: "var(--radius)",
            fontFamily: "var(--font-family-base)",
          }}
        >
          {/* Arrow — points toward the trigger */}
          <div
            className="absolute bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700"
            style={{
              ...(isAbove
                ? { bottom: -6, borderRight: "1px solid", borderBottom: "1px solid", transform: "rotate(45deg)" }
                : { top:    -6, borderLeft:  "1px solid", borderTop:    "1px solid", transform: "rotate(45deg)" }),
              left: btnRef.current ? `${btnRef.current.getBoundingClientRect().left + (btnRef.current.getBoundingClientRect().width / 2) - position.left - 5}px` : "16px",
              width: 10,
              height: 10,
            }}
          />
          <p
            className="text-zinc-900 dark:text-zinc-100 mb-3"
            style={{ fontSize: "var(--text-body2)", fontWeight: 600 }}
          >
            Condition guide
          </p>
          <div className="flex flex-col gap-3">
            {CONDITION_DEFS.map(c => (
              <div key={c.label}>
                <p
                  className="text-zinc-900 dark:text-zinc-100 mb-0.5"
                  style={{ fontSize: "var(--text-body3, 11px)", fontWeight: 600 }}
                >
                  {c.label}
                </p>
                <p
                  className="text-zinc-500 dark:text-zinc-400 leading-snug"
                  style={{ fontSize: "var(--text-body3, 11px)" }}
                >
                  {c.desc}
                </p>
              </div>
            ))}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

// ─── ExpandableText ───────────────────────────────────────────────────────────
interface ExpandableTextProps {
  text: string;
  expanded: boolean;
  onExpand: () => void;
}

const EXPAND_LINE_HEIGHT = 1.625;
const EXPAND_MAX_LINES   = 3;
const CHAR_WIDTH_RATIO   = 0.515; // Helvetica Neue avg char width ÷ font-size
const SHOW_MORE_TRIM     = 52;    // chars trimmed early so "Show more" fits inline

function ExpandableText({ text, expanded, onExpand }: ExpandableTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef   = useRef<HTMLSpanElement>(null);
  const [truncateAt, setTruncateAt] = useState<number | null>(null);

  const textStyle: React.CSSProperties = {
    fontFamily: "var(--font-family-base)",
    fontSize:   "var(--text-body2)",
    lineHeight: EXPAND_LINE_HEIGHT,
  };

  useEffect(() => {
    function recalc() {
      if (expanded) { setTruncateAt(null); return; }
      const el        = measureRef.current;
      const container = containerRef.current;
      if (!el || !container) return;
      const cs     = window.getComputedStyle(el);
      const lineH  = parseFloat(cs.lineHeight);
      const fontSz = parseFloat(cs.fontSize) || 14;
      const maxH   = (isNaN(lineH) ? fontSz * EXPAND_LINE_HEIGHT : lineH) * EXPAND_MAX_LINES;
      if (el.scrollHeight <= maxH + 2) { setTruncateAt(null); return; }
      const charsPerLine = Math.floor(container.clientWidth / (fontSz * CHAR_WIDTH_RATIO));
      setTruncateAt(Math.max(charsPerLine * EXPAND_MAX_LINES - SHOW_MORE_TRIM, 40));
    }
    recalc();
    const ro = new ResizeObserver(recalc);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [text, expanded]);

  if (expanded) {
    return (
      <div className="flex flex-col gap-2">
        {text.split(/\n\n|\n/).map((para, i) => (
          <p key={i} className="text-zinc-700 dark:text-zinc-300" style={textStyle}>
            {para}
          </p>
        ))}
      </div>
    );
  }

  const isTruncated = truncateAt !== null;
  const visibleText = isTruncated ? text.slice(0, truncateAt).trimEnd() : text;

  return (
    <div ref={containerRef} className="relative">
      {/* Hidden span — measures natural text height to detect overflow */}
      <span
        ref={measureRef}
        aria-hidden="true"
        style={{
          ...textStyle,
          position:      "absolute",
          top:           0,
          left:          0,
          right:         0,
          visibility:    "hidden",
          pointerEvents: "none",
          whiteSpace:    "pre-wrap",
          wordBreak:     "break-word",
        }}
      >
        {text}
      </span>

      {/* Visible text — "… Show more" appended inline on the last truncated line */}
      <div
        className="text-zinc-700 dark:text-zinc-300"
        style={{ ...textStyle, wordBreak: "break-word" }}
      >
        {visibleText}
        {isTruncated && (
          <span style={{ display: "contents" }}>
            {"… "}
            <button
              onClick={onExpand}
              className="inline text-zinc-900 dark:text-zinc-100 hover:opacity-60 transition-opacity cursor-pointer"
              style={{
                fontFamily:    "var(--font-family-base)",
                fontSize:      "var(--text-body2)",
                lineHeight:    EXPAND_LINE_HEIGHT,
                fontWeight:     400,
                textDecoration: "underline",
                verticalAlign:  "baseline",
              }}
            >
              show more
            </button>
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface ListingDetailProps {
  listing: ListingItem;
  onClose: () => void;
  onLike?: (id: string) => void;
  onBookmark?: (id: string) => void;
  onOpenDM?: (
    username: string,
    displayName: string,
    avatarUrl: string,
    isLive: boolean,
    listingTitle?: string,
    listingContext?: { itemId: string; price: number; imageUrl: string },
    initialMessage?: string
  ) => void;
  onRepost?: (item: ListingItem) => void;
  onSelectListing?: (item: ListingItem) => void;
  isLiked?: boolean;
  isBookmarked?: boolean;
  backLabel?: string;
  /** Called when the user taps "Get Directions" — parent draws the route on the map. */
  onGetDirections?: (listing: ListingItem) => void;
}

// ─── Main component ───────────────────────────────────────────────────────────
export function ListingDetail({
  listing,
  onClose,
  onOpenDM,
  onRepost,
  onSelectListing,
  backLabel = "All Listings",
  onGetDirections,
}: ListingDetailProps) {
  const { isLiked, toggleLike } = useLikedListings();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [ctxMenuPos, setCtxMenuPos] = useState<{ top: number; left: number } | null>(null);
  const ctxMenuBtnRef = useRef<HTMLButtonElement>(null);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [toastState, setToastState] = useState<{ msg: string; type: "success" | "warn" | "danger" } | null>(null);

  const [showFullPickupPayment, setShowFullPickupPayment] = useState(false);
  const pickupPaymentText = [listing.pickupDetails, listing.paymentDetails].filter(Boolean).join(' ');

  // Reset expanded states when listing changes
  useEffect(() => {
    setShowFullDescription(false);
    setShowFullPickupPayment(false);
  }, [listing.id]);

  // Local follow state for SellerHoverCard
  const [followedUsers, setFollowedUsers] = useState<Set<string>>(new Set());
  const onFollowToggle = (username: string) =>
    setFollowedUsers(prev => {
      const next = new Set(prev);
      next.has(username) ? next.delete(username) : next.add(username);
      return next;
    });

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-focus textarea after slide-in animation (without scrolling)
  useEffect(() => {
    const timer = setTimeout(() => { 
      if (textareaRef.current) {
        textareaRef.current.focus({ preventScroll: true });
      }
    }, 320);
    return () => clearTimeout(timer);
  }, [listing.id]);

  const handleSendMessage = () => {
    if (messageText.trim()) {
      onOpenDM?.(
        listing.username,
        listing.displayName,
        listing.avatarUrl,
        listing.status === "online",
        listing.title,
        { itemId: listing.id, price: listing.price, imageUrl: listing.images[0] },
        messageText
      );
      setMessageText("");
    }
  };

  const handleToast = (msg: string, type: "success" | "warn" | "danger" = "success") => {
    setToastState({ msg, type });
  };

  const getSellerNameShort = (displayName: string): string => {
    const parts = displayName.trim().split(" ");
    if (parts.length === 1) return parts[0];
    return `${parts[0]} ${parts[parts.length - 1][0]}.`;
  };

  const total = listing.images.length;
  const prev  = () => setCurrentImageIndex(c => Math.max(0, c - 1));
  const next  = () => setCurrentImageIndex(c => Math.min(total - 1, c + 1));

  const discountPct = listing.originalPrice
    ? Math.round((1 - listing.price / listing.originalPrice) * 100)
    : null;

  return (
    <div style={{ display: "contents" }}>
      <div
        className="absolute inset-0 bg-white dark:bg-zinc-950 z-0 flex flex-col"
        style={{ top: "0", fontFamily: "var(--font-family-base)" }}
      >
        {/* Nav header */}
        <div className="flex items-center justify-between px-4 py-4 bg-white dark:bg-zinc-950 flex-shrink-0">
          <button
            onClick={onClose}
            className="text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors font-normal flex items-center gap-1.5"
          >
            <ArrowLeft size={18} className="flex-shrink-0" />
            <span className="leading-none" style={{ fontSize: "var(--text-body2)" }}>Back to listings</span>
          </button>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 dark:text-zinc-500 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto pointer-events-auto">
          <div className="max-w-4xl mx-auto px-4 pt-0 pb-12">
            <div className="border border-zinc-200 dark:border-zinc-800" style={{ borderRadius: "var(--radius)" }}>

              {/* ── Seller info ────────────────────────────────────────────── */}
              <div className="px-3 pt-3 pb-2">
                <div className="flex items-center gap-3 relative">

                  {/* Avatar + hover card */}
                  <SellerHoverCard
                    item={listing}
                    followedUsers={followedUsers}
                    onFollowToggle={onFollowToggle}
                    onOpenDM={onOpenDM
                      ? (u, d, a, live) => onOpenDM(u, d, a, live)
                      : undefined}
                  >
                    <div className="relative flex-shrink-0 cursor-pointer">
                      <img
                        src={listing.avatarUrl}
                        alt={listing.displayName}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      {listing.status === "online" && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-zinc-700 dark:border-zinc-700" />
                      )}
                    </div>
                  </SellerHoverCard>

                  {/* Name + joinedDate — also hoverable */}
                  <SellerHoverCard
                    item={listing}
                    followedUsers={followedUsers}
                    onFollowToggle={onFollowToggle}
                    onOpenDM={onOpenDM
                      ? (u, d, a, live) => onOpenDM(u, d, a, live)
                      : undefined}
                  >
                    <div className="flex-1 cursor-pointer">
                      <div
                        className="font-semibold text-zinc-900 dark:text-zinc-100 hover:underline"
                        style={{ fontSize: "var(--text-body1)" }}
                      >
                        {getSellerNameShort(listing.displayName)}
                      </div>
                      <div
                        className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400"
                        style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", marginBottom: "var(--space-2)" }}
                      >
                        <MapPin size={12} className="flex-shrink-0" />
                        {listing.location}
                      </div>
                    </div>
                  </SellerHoverCard>

                  {/* Context menu - portal so it escapes overflow:hidden columns */}
                  <div className="absolute right-0 top-0">
                    <button
                      ref={ctxMenuBtnRef}
                      onClick={() => {
                        if (!showContextMenu && ctxMenuBtnRef.current) {
                          const rect = ctxMenuBtnRef.current.getBoundingClientRect();
                          setCtxMenuPos({ top: rect.bottom + 4, left: rect.right - 176 });
                        }
                        setShowContextMenu(v => !v);
                      }}
                      className="flex items-center justify-center p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      <MoreHorizontal size={20} />
                    </button>
                    {showContextMenu && ctxMenuPos && (
                      <ListingContextMenuPortal
                        item={listing}
                        pos={ctxMenuPos}
                        onClose={() => setShowContextMenu(false)}
                        onRepost={onRepost}
                        onToast={handleToast}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* ── Image Carousel ─────────────────────────────────────────── */}
              <div className="mb-0">
                <div
                  className="relative overflow-hidden bg-zinc-100 dark:bg-zinc-800 group/heartable group/carousel"
                  style={{ aspectRatio: "4/2.145" }}
                >
                  {/* Clickable strip — opens lightbox */}
                  <div
                    className="flex h-full transition-transform duration-300 ease-out"
                    style={{ transform: `translateX(-${currentImageIndex * 100}%)`, cursor: EXPAND_CURSOR }}
                    onClick={() => setLightboxOpen(true)}
                  >
                    {listing.images.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt=""
                        className="w-full h-full object-cover select-none flex-shrink-0"
                        draggable={false}
                      />
                    ))}
                  </div>

                  {/* Heart overlay */}
                  <ListingHeartButton
                    isLiked={isLiked(listing.id)}
                    onLike={() => toggleLike(listing.id)}
                    size={22}
                    variant="overlay"
                  />

                  {/* Prev / next arrows */}
                  {currentImageIndex > 0 && (
                    <button
                      onClick={prev}
                      className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 flex items-center justify-center text-white opacity-0 group-hover/carousel:opacity-100 transition-opacity z-10"
                      style={{ width: 43, height: 43 }}
                    >
                      <ChevronLeft size={20} strokeWidth={2.5} />
                    </button>
                  )}
                  {currentImageIndex < total - 1 && (
                    <button
                      onClick={next}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 flex items-center justify-center text-white opacity-0 group-hover/carousel:opacity-100 transition-opacity z-10"
                      style={{ width: 43, height: 43 }}
                    >
                      <ChevronRight size={20} strokeWidth={2.5} />
                    </button>
                  )}

                  {/* Dot indicators */}
                  {total > 1 && (
                    <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5 pointer-events-auto z-20">
                      {listing.images.map((_, i) => (
                        <button
                          key={i}
                          onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(i); }}
                          className="rounded-full transition-all duration-200 focus:outline-none flex-shrink-0"
                          style={{
                            width: i === currentImageIndex ? 20 : 6,
                            height: 6,
                            background: `rgba(255,255,255,${i === currentImageIndex ? 0.95 : 0.3})`,
                          }}
                          aria-label={`Go to image ${i + 1}`}
                        />
                      ))}
                    </div>
                  )}

                  {/* Discount badge */}
                  {discountPct && (
                    <div
                      className="absolute top-3 left-3 bg-red-500 text-white px-3 font-semibold flex items-center gap-1"
                      style={{
                        borderRadius: "var(--radius)",
                        paddingTop: "5px",
                        paddingBottom: "5px",
                        fontSize: "var(--text-body2)",
                        transform: "translateY(1px)",
                      }}
                    >
                      {discountPct}% OFF
                    </div>
                  )}
                </div>
              </div>

              {/* ── Price row — no heart, no divider ──────────────────────── */}
              <div className="flex items-center gap-2 px-3 mb-2 mt-4">
                <span className="font-bold" style={{ fontSize: "var(--text-h6)", color: "#090" }}>
                  ${listing.price}
                </span>
                {listing.originalPrice && (
                  <span
                    className="text-zinc-400 dark:text-zinc-600 line-through font-normal"
                    style={{ fontSize: "var(--text-body1)" }}
                  >
                    ${listing.originalPrice}
                  </span>
                )}
              </div>

              {/* ── Title ──────────────────────────────────────────────────── */}
              <div className="px-3 mb-1">
                <h1
                  className="text-zinc-900 dark:text-zinc-100"
                  style={{ fontSize: "var(--text-body1)", fontWeight: 600, lineHeight: 1.3, fontFamily: "var(--font-family-base)" }}
                >
                  {listing.title}
                </h1>
              </div>

              {/* ── Description ────────────────────────────────────────────── */}
              <div className="px-3" style={{ marginBottom: "8px" }}>
                <ExpandableText
                  text={listing.description}
                  expanded={showFullDescription}
                  onExpand={() => setShowFullDescription(true)}
                />
              </div>

              {/* ── Location + timestamp ───────────────────────────────────── */}
              <div style={{ marginBottom: "var(--spacing-16)", marginTop: "4px" }} />

              {/* ── Product Details ─────────────────────────────────────────── */}
              <div className="mb-6 px-3" style={{ marginTop: "0" }}>
                <h2
                  className="mb-4 text-zinc-900 dark:text-zinc-100"
                  style={{ fontSize: "var(--text-body2)", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
                >
                  Product Details
                </h2>
                <div className="flex flex-col gap-2.5">

                  {/* Brand — only shown if listing has brand */}
                  {listing.brand && (
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-900 dark:text-zinc-100" style={{ fontWeight: 500, fontSize: "var(--text-body2)" }}>Brand</span>
                      <a
                        href="#"
                        className="text-zinc-600 dark:text-zinc-400 underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                        style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}
                        onClick={e => e.preventDefault()}
                      >
                        {listing.brand}
                      </a>
                    </div>
                  )}

                  {/* Model — only shown if listing has model */}
                  {listing.model && (
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-900 dark:text-zinc-100" style={{ fontWeight: 500, fontSize: "var(--text-body2)" }}>Model</span>
                      <span className="text-zinc-600 dark:text-zinc-400" style={{ fontSize: "var(--text-body2)" }}>{listing.model}</span>
                    </div>
                  )}

                  {/* Firm on price */}
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-900 dark:text-zinc-100" style={{ fontWeight: 500, fontSize: "var(--text-body2)" }}>
                      Firm on price
                    </span>
                    <span className="text-zinc-600 dark:text-zinc-400" style={{ fontSize: "var(--text-body2)" }}>
                      Yes
                    </span>
                  </div>

                  {/* Condition with tooltip */}
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-900 dark:text-zinc-100 flex items-center" style={{ fontWeight: 500, fontSize: "var(--text-body2)" }}>
                      Condition
                      <ConditionTooltip />
                    </span>
                    <span className="text-zinc-600 dark:text-zinc-400 capitalize" style={{ fontSize: "var(--text-body2)" }}>
                      {listing.condition}
                    </span>
                  </div>

                  {/* Remaining static rows */}
                  {[
                    { label: "Type",          value: listing.displayCategory },
                    { label: "Location",      value: listing.location },
                    { label: "Listed",        value: listing.timeAgo },
                  ].map(row => (
                    <div key={row.label} className="flex justify-between items-center">
                      <span className="text-zinc-900 dark:text-zinc-100" style={{ fontWeight: 500, fontSize: "var(--text-body2)" }}>
                        {row.label}
                      </span>
                      <span className="text-zinc-600 dark:text-zinc-400" style={{ fontSize: "var(--text-body2)" }}>
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Pickup & Payment details ───────────────────────────────── */}
              {(listing.pickupDetails || listing.paymentDetails) && (
                <div className="mb-6 px-3 pt-3">
                  <div className="flex items-center gap-1 mb-2">
                    <PickupPaymentIcon
                      size={16}
                      className="text-zinc-900 dark:text-zinc-100 flex-shrink-0"
                    />
                    <h2
                      className="text-zinc-900 dark:text-zinc-100"
                      style={{ fontSize: "var(--text-body2)", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
                    >
                      Pickup & Payment
                    </h2>
                  </div>
                  <ExpandableText
                    text={pickupPaymentText}
                    expanded={showFullPickupPayment}
                    onExpand={() => setShowFullPickupPayment(true)}
                  />
                  
                </div>
              )}

              {/* ── Message input ──────────────────────────────────────────── */}
              <div className="mb-6 px-3">
                <div className="flex items-center gap-1 mb-3">
                  <MessagesSquare
                    size={16}
                    className="text-zinc-900 dark:text-zinc-100 flex-shrink-0"
                    strokeWidth={2.25}
                  />
                  <h2
                    className="text-zinc-900 dark:text-zinc-100"
                    style={{ fontSize: "var(--text-body2)", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
                  >
                    Message {getSellerNameShort(listing.displayName)}
                  </h2>
                </div>
                <textarea
                  ref={textareaRef}
                  value={messageText}
                  onChange={e => setMessageText(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder={`Hi ${listing.displayName.trim().split(' ')[0]}, is this available?`}
                  className="w-full px-4 py-3 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 border border-zinc-200 dark:border-zinc-900 outline-none resize-none mb-3 pointer-events-auto"
                  style={{ borderRadius: "var(--radius)", fontSize: "var(--text-body1)", minHeight: "74px" }}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!messageText.trim()}
                  className="w-full py-2.5 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors flex items-center justify-center gap-1"
                  style={{ borderRadius: "var(--radius)", fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-medium)" }}
                >
                  <MessageCircle size={15} />
                  Send Message
                </button>
              </div>

              {/* ── Share listing ──────────────────────────────────────────── */}
              <ShareListingRow
                listing={listing}
                onRepost={onRepost}
                onToast={handleToast}
              />

              {/* ── Nearby listings ────────────────────────────────────────── */}
              <NearbyListingsSection listing={listing} onSelectListing={onSelectListing} />

            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen lightbox */}
      {lightboxOpen && (
        <FullscreenLightbox
          listing={listing}
          startIndex={currentImageIndex}
          onClose={() => setLightboxOpen(false)}
          onOpenDM={onOpenDM}
          onRepost={onRepost}
          onToast={handleToast}
          followedUsers={followedUsers}
          onFollowToggle={onFollowToggle}
          onGetDirections={(item) => {
            // Close the lightbox first, then bubble up to parent
            setLightboxOpen(false);
            onGetDirections?.(item);
          }}
        />
      )}

      {/* Toast */}
      {toastState && createPortal(
        <DetailToast
          msg={toastState.msg}
          type={toastState.type}
          onDone={() => setToastState(null)}
        />,
        document.body
      )}
    </div>
  );
}

// ─── Toast ─────────��────��─────────────────────────────────────────────────────
function DetailToast({
  msg,
  type = "success",
  onDone,
}: {
  msg: string;
  type?: "success" | "warn" | "danger";
  onDone: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [msg]);

  const bg =
    type === "danger" ? "bg-red-600" :
    type === "warn"   ? "bg-amber-500" :
    "bg-zinc-900 dark:bg-zinc-100";
  const text =
    type === "danger" || type === "warn" ? "text-white" : "text-white dark:text-zinc-900";

  return (
    <div
      className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-[9999] ${bg} ${text} px-5 py-3 rounded-full shadow-2xl flex items-center gap-2.5 pointer-events-none`}
      style={{
        fontSize: "var(--text-body3)",
        animation: "toastIn 0.22s cubic-bezier(0.34,1.56,0.64,1)",
        fontFamily: "var(--font-family-base)",
      }}
    >
      {type === "success" && <Check size={14} className="flex-shrink-0" />}
      {type === "warn"    && <Flag size={14} className="flex-shrink-0" />}
      {type === "danger"  && <AlertTriangle size={14} className="flex-shrink-0" />}
      {msg}
    </div>
  );
}

// ─── Haversine distance (miles) ───────────────────────────────────────────────
function haversineMiles(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3958.8;
  const toRad = (d: number) => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─── Sponsored Card for Nearby Listings ──────────────────────────────────────
function NearbyListingSponsoredCard() {
  return (
    <div
      className="relative border overflow-hidden"
      style={{
        borderRadius: "var(--radius)",
        backgroundColor: "var(--muted)",
        borderColor: "var(--border)",
        fontFamily: "var(--font-family-base)",
        minHeight: 160,
      }}
    >
      <div className="absolute bottom-2.5 right-3">
        <span
          style={{
            fontSize: "var(--text-label)",
            color: "var(--muted-foreground)",
            fontFamily: "var(--font-family-base)",
          }}
        >
          Sponsored
        </span>
      </div>
    </div>
  );
}

// ─── Nearby Listing Card ──────────────────────────────────────────────────────
function NearbyListingCard({
  item,
  distLabel,
  onSelect,
}: {
  item: (typeof ALL_LISTINGS)[0] & { _dist: number };
  distLabel: string;
  onSelect?: () => void;
}) {
  const discPct = item.originalPrice
    ? Math.round((1 - item.price / item.originalPrice) * 100)
    : null;
  const dotColor =
    item.status === "online" ? "#10b981" :
    item.status === "syncing" ? "#f59e0b" : null;

  return (
    <div
      onClick={onSelect}
      className="bg-white dark:bg-zinc-900 overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700 hover:-translate-y-0.5 transition-[border-color,box-shadow,transform] duration-200 cursor-pointer"
      style={{ borderRadius: "var(--radius)" }}
    >
      {/* ── Image ── */}
      <div
        className="relative w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800"
        style={{ aspectRatio: "4 / 3" }}
      >
        <img
          src={item.images[0]}
          alt={item.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {discPct && (
          <div
            className="absolute top-2 left-2 bg-red-500 text-white px-1.5 py-0.5"
            style={{
              borderRadius: "calc(var(--radius) / 2)",
              fontSize: "var(--text-overline)",
              fontFamily: "var(--font-family-base)",
              fontWeight: 700,
              lineHeight: 1.3,
            }}
          >
            {discPct}% off
          </div>
        )}
      </div>

      {/* ── Body ── */}
      <div style={{ padding: "12px 12px 10px" }}>
        {/* Price */}
        <div className="flex items-baseline gap-1.5 mb-1">
          <span
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-body1)",
              fontWeight: 700,
              color: "#090",
              lineHeight: 1.2,
            }}
          >
            ${item.price.toLocaleString()}
          </span>
          {item.originalPrice && (
            <span
              className="text-zinc-400 dark:text-zinc-600 line-through"
              style={{
                fontSize: "var(--text-body2)",
                fontFamily: "var(--font-family-base)",
                fontWeight: 400,
              }}
            >
              ${item.originalPrice.toLocaleString()}
            </span>
          )}
        </div>

        {/* Title */}
        <div
          className="text-zinc-900 dark:text-zinc-100 mb-1.5"
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-body1)",
            fontWeight: 600,
            lineHeight: 1.3,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {item.title}
        </div>

        {/* Description — 3 lines, gray */}
        {item.description && (
          <div
            className="text-zinc-500 dark:text-zinc-400 mb-2"
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-body2)",
              lineHeight: 1.5,
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {item.description}
          </div>
        )}

        {/* Listed time with clock icon */}
        <div
          className="flex items-center gap-1 text-zinc-400 dark:text-zinc-500"
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-body3)",
            lineHeight: 1.4,
          }}
        >
          <Clock size={10} className="flex-shrink-0" />
          <span>Listed {item.timeAgo}</span>
        </div>
      </div>

      {/* ── Seller row ── */}
      <div
        className="flex items-center gap-2.5 border-t border-zinc-100 dark:border-zinc-800"
        style={{ padding: "8px 12px 10px" }}
      >
        {/* Avatar with online dot */}
        <div className="relative flex-shrink-0">
          <img
            src={item.avatarUrl}
            alt={item.displayName}
            className="w-10 h-10 rounded-full object-cover"
          />
          {dotColor && (
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-zinc-900"
              style={{ backgroundColor: dotColor }}
            />
          )}
        </div>

        {/* Name + location stacked */}
        <div className="flex-1 min-w-0">
          <div
            className="text-zinc-900 dark:text-zinc-100 truncate"
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-body2)",
              fontWeight: 600,
              lineHeight: 1.3,
            }}
          >
            {item.displayName}
          </div>
          <div
            className="flex items-center gap-0.5 text-zinc-400 dark:text-zinc-500 truncate"
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-body3)",
              lineHeight: 1.3,
            }}
          >
            <MapPin size={9} className="flex-shrink-0" />
            <span className="truncate">
              {item.hideAddress ? getPrivacyLocation(item.id) : item.location.split(",")[0]}
            </span>
          </div>
        </div>

        {/* More options button */}
        <button
          onClick={(e) => e.stopPropagation()}
          className="flex-shrink-0 p-1 -mr-1 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          aria-label="More options"
        >
          <MoreHorizontal size={16} />
        </button>
      </div>
    </div>
  );
}

// ─── Nearby Listings Section ─────────────────────────────────────────────────
const PAGE_SIZE = 8;

interface NearbyListingsSectionProps {
  listing: ListingItem;
  onSelectListing?: (item: ListingItem) => void;
}

function NearbyListingsSection({ listing, onSelectListing }: NearbyListingsSectionProps) {
  const nearby = React.useMemo(() => {
    return ALL_LISTINGS
      .filter(l => l.id !== listing.id)
      .map(l => ({ ...l, _dist: haversineMiles(listing.lat, listing.lng, l.lat, l.lng) }))
      .filter(l => l._dist <= 5)
      .sort((a, b) => a._dist - b._dist);
  }, [listing.id, listing.lat, listing.lng]);

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setVisibleCount(PAGE_SIZE); }, [listing.id]);

  useEffect(() => {
    if (nearby.length <= PAGE_SIZE) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          setVisibleCount(c => Math.min(c + PAGE_SIZE, nearby.length));
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [nearby.length]);

  const visible = nearby.slice(0, visibleCount);

  // Two separate flex columns matching ListingsScrollPanel's grid layout:
  // Left  → even-indexed items (0, 2, 4…)
  // Right → SponsoredCard first, then odd-indexed items (1, 3, 5…)
  const leftItems  = visible.filter((_, i) => i % 2 === 0);
  const rightItems = visible.filter((_, i) => i % 2 !== 0);

  return (
    <div
      className="mt-2 mb-0 px-3 pt-5 pb-6"
      style={{ borderTop: "1px solid var(--border)" }}
    >
      <h2
        className="mb-4 text-zinc-900 dark:text-zinc-100"
        style={{ fontSize: "var(--text-body1)", fontWeight: 700, fontFamily: "var(--font-family-base)" }}
      >
        Nearby Listings
      </h2>

      {nearby.length === 0 ? (
        <div
          className="text-zinc-500 dark:text-zinc-400 py-4 text-center"
          style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}
        >
          No listings found nearby
        </div>
      ) : (
        <div style={{ display: "contents" }}>
          <div className="flex gap-3">
            {/* Left column */}
            <div className="flex-1 min-w-0 flex flex-col gap-3">
              {leftItems.map((item) => {
                const distLabel = item._dist < 0.1 ? "< 0.1 mi" : `${item._dist.toFixed(1)} mi`;
                return (
                  <NearbyListingCard
                    key={item.id}
                    item={item}
                    distLabel={distLabel}
                    onSelect={() => onSelectListing?.(item)}
                  />
                );
              })}
            </div>

            {/* Right column — Sponsored card at top, then odd items */}
            <div className="flex-1 min-w-0 flex flex-col gap-3">
              <NearbyListingSponsoredCard />
              {rightItems.map((item) => {
                const distLabel = item._dist < 0.1 ? "< 0.1 mi" : `${item._dist.toFixed(1)} mi`;
                return (
                  <NearbyListingCard
                    key={item.id}
                    item={item}
                    distLabel={distLabel}
                    onSelect={() => onSelectListing?.(item)}
                  />
                );
              })}
            </div>
          </div>

          {visibleCount < nearby.length && (
            <div ref={sentinelRef} className="h-8 mt-3 flex items-center justify-center">
              <div
                className="text-zinc-400 dark:text-zinc-500"
                style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)" }}
              >
                Loading more…
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}