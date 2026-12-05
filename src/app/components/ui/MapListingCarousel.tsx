import React, { useRef, useEffect, useCallback, useState } from "react";
import { MapPin, X, Clock } from "lucide-react";
import { ListingItem, getPrivacyLocation } from "../listingsData";

// ─── Card dimensions ──────────────────────────────────────────────────────────
// CAROUSEL_CARD_W is the MAX width a card can reach on wide screens.
// On smaller screens the actual card width shrinks responsively so cards always
// fit the viewport with a small side-peek to hint at adjacent cards.
export const CAROUSEL_CARD_W   = 392; // max card width (px) — kept for compat
export const CAROUSEL_CARD_GAP = 12;  // gap between cards (px)

const CARD_MAX_W  = 392;   // maximum card width
const SIDE_PEEK   = 18;    // px of adjacent card visible on each side
const MIN_CARD_W  = 260;   // never go below this

interface MapListingCarouselProps {
  items: ListingItem[];
  activeId: string | null;
  onActiveChange: (id: string) => void;
  onViewListing: (item: ListingItem) => void;
  onClose: () => void;
}

export function MapListingCarousel({
  items,
  activeId,
  onActiveChange,
  onViewListing,
  onClose,
}: MapListingCarouselProps) {
  const wrapperRef        = useRef<HTMLDivElement>(null);  // outer sizing anchor
  const containerRef      = useRef<HTMLDivElement>(null);  // scroll container
  const isDraggingRef     = useRef(false);
  const dragEndTimerRef   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressRef       = useRef(false);
  const lastDragIdxRef    = useRef<number>(-1);
  const mountTimeRef      = useRef<number>(Date.now());

  // ── Responsive card width ─────────────────────────────────────────────────
  const [cardWidth, setCardWidth] = useState(CARD_MAX_W);
  // Keep a ref so scroll callbacks always see the current value without
  // needing to be recreated every resize.
  const cardWidthRef = useRef(CARD_MAX_W);

  useEffect(() => {
    const anchor = wrapperRef.current;
    if (!anchor) return;

    const measure = () => {
      // Use the wrapper's offsetWidth as the available container width.
      const available = anchor.offsetWidth;
      if (!available) return;
      // Leave room for peek on both sides: available − 2*(SIDE_PEEK + gap/2)
      const raw = available - SIDE_PEEK * 2 - CAROUSEL_CARD_GAP;
      const w   = Math.max(MIN_CARD_W, Math.min(CARD_MAX_W, raw));
      if (Math.abs(w - cardWidthRef.current) > 1) {
        cardWidthRef.current = w;
        setCardWidth(w);
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(anchor);
    return () => ro.disconnect();
  }, []);

  const step = cardWidth + CAROUSEL_CARD_GAP;

  // ── Edge-fade state ───────────────────────────────────────────────────────
  const [canScrollLeft,  setCanScrollLeft ] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(items.length > 1);

  const updateEdgeFades = useCallback((el: HTMLDivElement) => {
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 8);
  }, []);

  // ── On mount: jump immediately to active card ─────────────────────────────
  useEffect(() => {
    mountTimeRef.current = Date.now();
    if (!containerRef.current || !activeId) return;
    const idx = items.findIndex(i => i.id === activeId);
    if (idx >= 0) {
      suppressRef.current   = true;
      containerRef.current.scrollLeft = idx * cardWidthRef.current + idx * CAROUSEL_CARD_GAP;
      lastDragIdxRef.current = idx;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── When activeId changes externally (map pin click): smooth-scroll ───────
  useEffect(() => {
    if (suppressRef.current) { suppressRef.current = false; return; }
    if (isDraggingRef.current) return;
    if (!containerRef.current || !activeId) return;
    const idx = items.findIndex(i => i.id === activeId);
    if (idx >= 0) {
      lastDragIdxRef.current = idx;
      containerRef.current.scrollTo({
        left: idx * (cardWidthRef.current + CAROUSEL_CARD_GAP),
        behavior: "smooth",
      });
    }
  }, [activeId, items]);

  // ── When card width changes: re-snap to active card without animation ─────
  useEffect(() => {
    if (!containerRef.current || !activeId) return;
    const idx = items.findIndex(i => i.id === activeId);
    if (idx >= 0) {
      suppressRef.current   = true;
      containerRef.current.scrollLeft = idx * (cardWidth + CAROUSEL_CARD_GAP);
      lastDragIdxRef.current = idx;
    }
  // We intentionally only re-snap when cardWidth changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardWidth]);

  // ── Scroll handler ────────────────────────────────────────────────────────
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      isDraggingRef.current = true;

      const scrollLeft = e.currentTarget.scrollLeft;
      const curStep    = cardWidthRef.current + CAROUSEL_CARD_GAP;
      const rawIdx     = scrollLeft / curStep;
      const nearestIdx = Math.round(rawIdx);
      const clamped    = Math.max(0, Math.min(nearestIdx, items.length - 1));

      if (clamped !== lastDragIdxRef.current) {
        lastDragIdxRef.current = clamped;
        const item = items[clamped];
        if (item && item.id !== activeId) {
          suppressRef.current = true;
          onActiveChange(item.id);
        }
      }

      if (dragEndTimerRef.current) clearTimeout(dragEndTimerRef.current);
      dragEndTimerRef.current = setTimeout(() => {
        isDraggingRef.current = false;
      }, 120);

      updateEdgeFades(e.currentTarget);
    },
    [items, activeId, onActiveChange, updateEdgeFades],
  );

  const activeIdx = activeId ? items.findIndex(i => i.id === activeId) : -1;
  if (items.length === 0) return null;

  // Centre-align padding: positions the active card dead-centre in the track
  const sidePad = `calc(50% - ${cardWidth / 2}px)`;

  return (
    <div ref={wrapperRef} style={{ position: "relative", userSelect: "none", width: "100%" }}>

      {/* ── Close button ─────────────────────────────────────────────────── */}
      <button
        onClick={onClose}
        aria-label="Close map preview"
        style={{
          position: "absolute",
          top: -14,
          right: 16,
          zIndex: 10,
          width: 30,
          height: 30,
          borderRadius: "50%",
          backgroundColor: "var(--background)",
          border: "1.5px solid var(--border)",
          boxShadow: "0 2px 10px #0000002e",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          color: "var(--foreground)",
          flexShrink: 0,
        }}
      >
        <X size={13} />
      </button>

      {/* ── Snap-scroll container + edge gradient masks ───────────────────── */}
      <div style={{ position: "relative" }}>

        {/* Left gradient fade */}
        {canScrollLeft && (
          <div
            style={{
              position: "absolute",
              left: 0, top: 0, bottom: 0,
              width: Math.min(60, cardWidth * 0.15),
              pointerEvents: "none",
              zIndex: 2,
              background: "linear-gradient(to right, var(--background) 10%, transparent 100%)",
            }}
          />
        )}
        {/* Right gradient fade */}
        {canScrollRight && (
          <div
            style={{
              position: "absolute",
              right: 0, top: 0, bottom: 0,
              width: Math.min(60, cardWidth * 0.15),
              pointerEvents: "none",
              zIndex: 2,
              background: "linear-gradient(to left, var(--background) 10%, transparent 100%)",
            }}
          />
        )}

        <div
          ref={containerRef}
          onScroll={handleScroll}
          style={{
            display: "flex",
            gap: `${CAROUSEL_CARD_GAP}px`,
            overflowX: "scroll",
            scrollSnapType: "x mandatory",
            scrollBehavior: "auto",
            paddingLeft:   sidePad,
            paddingRight:  sidePad,
            paddingTop: 8,
            paddingBottom: 12,
            WebkitOverflowScrolling: "touch",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          } as React.CSSProperties}
        >
          {items.map((item) => {
            const isActive = item.id === activeId;
            const imgs     = item.images.slice(0, 3);
            const hasDisc  = !!item.originalPrice && item.originalPrice > item.price;

            return (
              <div
                key={item.id}
                onClick={() => {
                  const age = Date.now() - mountTimeRef.current;
                  if (age < 400) return;
                  onViewListing(item);
                }}
                style={{
                  flexShrink: 0,
                  width: `${cardWidth}px`,
                  scrollSnapAlign: "center",
                  borderRadius: "var(--radius)",
                  overflow: "hidden",
                  backgroundColor: "var(--background)",
                  boxShadow: isActive
                    ? "0 10px 32px #00000038, 0 2px 10px #0000001f"
                    : "0 2px 12px #00000021, 0 1px 4px #00000012",
                  transform: isActive ? "scale(1.0)" : "scale(0.94)",
                  transition: "transform 0.22s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.22s ease",
                  cursor: "pointer",
                }}
              >
                {/* ── Three equal-width photos side by side ───────────── */}
                <div style={{ display: "flex", height: 90, gap: 2 }}>
                  {[0, 1, 2].map(i => (
                    <div
                      key={i}
                      style={{ flex: "1 1 0", overflow: "hidden", minWidth: 0 }}
                    >
                      {imgs[i] ? (
                        <img
                          src={imgs[i]}
                          alt={i === 0 ? item.title : ""}
                          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                          loading="lazy"
                        />
                      ) : (
                        <div style={{ width: "100%", height: "100%", backgroundColor: "var(--muted)" }} />
                      )}
                    </div>
                  ))}
                </div>

                {/* ── Info area ──────────────────────────────────────── */}
                <div style={{ padding: "10px 12px 12px" }}>

                  {/* Price row */}
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 6 }}>
                    <span
                      style={{
                        fontFamily: "var(--font-family-base)",
                        fontSize: "16px",
                        fontWeight: 700,
                        color: "#090",
                        lineHeight: 1.2,
                      }}
                    >
                      ${item.price.toLocaleString()}
                    </span>
                    {hasDisc && (
                      <span
                        style={{
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-body3)",
                          fontWeight: "var(--font-weight-regular)",
                          color: "var(--muted-foreground)",
                          textDecoration: "line-through",
                          lineHeight: 1.2,
                        }}
                      >
                        ${item.originalPrice!.toLocaleString()}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <p
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-body1)",
                      fontWeight: "var(--font-weight-semibold)",
                      color: "var(--foreground)",
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                      marginBottom: 8,
                      lineHeight: 1.3,
                    }}
                  >
                    {item.title}
                  </p>

                  {/* User profile row */}
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 6, marginBottom: 10 }}>
                    <img
                      src={item.avatarUrl}
                      alt={item.displayName}
                      style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
                    />
                    <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1, gap: 2 }}>
                      <span
                        style={{
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-body3)",
                          fontWeight: "var(--font-weight-medium)",
                          color: "var(--foreground)",
                          overflow: "hidden",
                          whiteSpace: "nowrap",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {item.displayName}
                      </span>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <MapPin size={10} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                        <span
                          style={{
                            fontFamily: "var(--font-family-base)",
                            fontSize: "var(--text-body3)",
                            color: "var(--muted-foreground)",
                            overflow: "hidden",
                            whiteSpace: "nowrap",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {item.hideAddress ? getPrivacyLocation(item.id) : item.location}
                        </span>
                      </div>
                      {/* Timestamp */}
                      <div style={{ display: "flex", alignItems: "center", gap: 3, flexWrap: "wrap" }}>
                        <Clock size={10} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                        <span
                          style={{
                            fontFamily: "var(--font-family-base)",
                            fontSize: "var(--text-body3)",
                            color: "var(--muted-foreground)",
                          }}
                        >
                          {item.timeAgo}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* View Listing button */}
                  <div style={{ padding: "0 12px" }}>
                    <button
                      onClick={e => { e.stopPropagation(); onViewListing(item); }}
                      style={{
                        width: "100%",
                        height: 34,
                        borderRadius: "var(--radius)",
                        backgroundColor: "var(--background)",
                        color: "var(--foreground)",
                        fontFamily: "var(--font-family-base)",
                        fontSize: "var(--text-body3)",
                        fontWeight: "var(--font-weight-medium)",
                        border: "1px solid var(--border)",
                        cursor: "pointer",
                        letterSpacing: "0.01em",
                      }}
                    >
                      View Listing
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>{/* end gradient wrapper */}

      {/* ── Counter pill ────────────────────────────────────────────────────── */}
      {activeIdx >= 0 && (
        <div
          style={{
            textAlign: "center",
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-label, 11px)",
            color: "var(--muted-foreground)",
            marginTop: -4,
            paddingBottom: 2,
          }}
        >
          {activeIdx + 1} of {items.length}
        </div>
      )}
    </div>
  );
}