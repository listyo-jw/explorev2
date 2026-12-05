import { useState, useRef, useEffect } from "react";
import { Heart, Send, Bookmark, MapPin, Clock, MoreHorizontal, X, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { ALL_LISTINGS, BATCH_SIZE, INITIAL_COUNT, ListingItem } from "./listingsData";

// ─── Post shape (adapted from ListingItem) ────────────────────────────────────
interface Post {
  id: string;
  username: string;
  displayName: string;
  category: string;
  avatar: string;
  images: string[];
  title: string;
  price: string;
  caption: string;
  location: string;
  timeAgo: string;
  likes: number;
  status: "online" | "offline" | "syncing" | null;
}

function adaptToPost(item: ListingItem): Post {
  return {
    id:          item.id,
    username:    item.username,
    displayName: item.displayName,
    category:    item.displayCategory,
    avatar:      item.avatarUrl,
    images:      item.images,
    title:       item.title,
    price:       `$${item.price.toLocaleString()}`,
    caption:     item.description,
    location:    item.location,
    timeAgo:     item.timeAgo,
    likes:       item.likes,
    status:      item.status,
  };
}

// ─── Status dot colors ────────────────────────────────────────────────────────
const statusDot: Record<string, string> = {
  online:  "#10b981",
  offline: "#9ca3af",
  syncing: "#f59e0b",
};

// ─── Instagram-style image carousel ──────────────────────────────────────────
const MAX_DOTS = 6;

function ImageCarousel({ images, initialIndex = 0 }: { images: string[]; initialIndex?: number }) {
  const clampedStart = Math.min(initialIndex, Math.max(0, images.length - 1));
  const [current, setCurrent]         = useState(clampedStart);
  const [windowStart, setWindowStart] = useState(clampedStart);
  const touchStartX                   = useRef<number | null>(null);
  const total                         = images.length;
  const visibleDots                   = Math.min(total, MAX_DOTS);

  const goTo = (idx: number) => {
    const next = Math.max(0, Math.min(total - 1, idx));
    setWindowStart(prev => {
      let w = prev;
      if (next < w + 1 && w > 0)                          w = Math.max(0, next - 1);
      if (next > w + visibleDots - 2 && w + visibleDots < total) w = Math.min(total - visibleDots, next - (visibleDots - 2));
      return w;
    });
    setCurrent(next);
  };

  const prev = (e: React.MouseEvent) => { e.stopPropagation(); goTo(current - 1); };
  const next = (e: React.MouseEvent) => { e.stopPropagation(); goTo(current + 1); };

  const dotIndices = Array.from({ length: visibleDots }, (_, i) => windowStart + i);

  return (
    <div
      className="carousel-root relative mx-4 mb-3 overflow-hidden bg-zinc-100 dark:bg-zinc-800 group/carousel"
      style={{ aspectRatio: "16/9" }}
      onTouchStart={e => { touchStartX.current = e.touches[0].clientX; }}
      onTouchEnd={e => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(dx) > 30) dx < 0 ? goTo(current + 1) : goTo(current - 1);
        touchStartX.current = null;
      }}
    >
      <div
        className="flex h-full transition-transform duration-300 ease-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt=""
            className="w-full h-full object-cover select-none flex-shrink-0"
            draggable={false}
          />
        ))}
      </div>

      {current > 0 && (
        <button
          onClick={prev}
          className="carousel-nav absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 flex items-center justify-center text-white opacity-0 group-hover/carousel:opacity-100 transition-all duration-150 z-10"
          aria-label="Previous image"
        >
          <ChevronLeft size={18} strokeWidth={2.5} />
        </button>
      )}

      {current < total - 1 && (
        <button
          onClick={next}
          className="carousel-nav absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 flex items-center justify-center text-white opacity-0 group-hover/carousel:opacity-100 transition-all duration-150 z-10"
          aria-label="Next image"
        >
          <ChevronRight size={18} strokeWidth={2.5} />
        </button>
      )}

      {total > 1 && (
        <div style={{ display: "contents" }}>
          <div className="absolute bottom-2 left-0 right-0 flex items-center justify-center gap-1.5 pointer-events-auto z-20">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={(e) => { e.stopPropagation(); goTo(i); }}
                className="rounded-full transition-all duration-200 focus:outline-none flex-shrink-0"
                style={{
                  width: i === current ? 20 : 6,
                  height: 6,
                  background: `rgba(255,255,255,${i === current ? 0.95 : 0.3})`,
                }}
                aria-label={`View photo ${i + 1}${i === current ? " (current)" : ""}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Post card ────────────────────────────────────────────────────────────────
function PostCard({
  post,
  isSelected,
  onSelect,
  mode = "feed",
  onClose,
  onOpenDM,
}: {
  post: Post;
  isSelected: boolean;
  onSelect: () => void;
  mode?: "feed" | "preview";
  onClose?: () => void;
  onOpenDM?: (username: string, displayName: string, avatar: string, isLive: boolean, listingTitle?: string) => void;
}) {
  const [liked,     setLiked    ] = useState(false);
  const [bookmarked,setBookmarked] = useState(false);
  const dotColor = post.status ? statusDot[post.status] : null;
  const isPreview = mode === "preview";
  const hasPhoto  = post.images.length > 0;

  return (
    <article
      onClick={!isPreview ? onSelect : undefined}
      className={[
        "bg-white dark:bg-zinc-900 transition-colors",
        !isPreview && "border-b border-zinc-100 dark:border-zinc-800",
        !isPreview ? "cursor-pointer" : "",
        !isPreview && (isSelected
          ? "bg-zinc-50 dark:bg-zinc-800/50"
          : "hover:bg-zinc-50/60 dark:hover:bg-zinc-800/20"),
      ].filter(Boolean).join(" ")}
    >
      {/* ── Header ── */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-3">
        <div className="relative flex-shrink-0">
          <img
            src={post.avatar}
            alt={post.displayName}
            onClick={(e) => { e.stopPropagation(); onOpenDM?.(post.username, post.displayName, post.avatar, post.status === "online", post.title); }}
            className="w-10 h-10 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
          />
          {dotColor && (
            <span
              className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-zinc-900"
              style={{ backgroundColor: dotColor }}
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p
            onClick={(e) => { e.stopPropagation(); onOpenDM?.(post.username, post.displayName, post.avatar, post.status === "online", post.title); }}
            className="font-bold text-zinc-900 dark:text-white truncate cursor-pointer hover:underline"
            style={{ fontSize: "13px" }}
          >
            {post.displayName}
          </p>
          <p className="flex items-center gap-1.5 text-zinc-400 dark:text-zinc-500" style={{ fontSize: "12px", position: "relative", top: "-2px" }}>
            {post.timeAgo}
          </p>
        </div>

        {isPreview ? (
          <button
            onClick={e => { e.stopPropagation(); onClose?.(); }}
            className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors rounded-lg flex-shrink-0"
          >
            <X size={16} />
          </button>
        ) : (
          <button
            onClick={e => e.stopPropagation()}
            className="p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors rounded-lg flex-shrink-0"
          >
            <MoreHorizontal size={16} />
          </button>
        )}
      </div>

      {/* ── Image carousel (when photo exists) ── */}
      {hasPhoto && <ImageCarousel images={post.images} initialIndex={0} />}

      {/* ── Title + price — above actions only when NO photo ── */}
      {!hasPhoto && (
        <div className="px-4 mb-2 flex items-start gap-2">
          <span className="flex-shrink-0" style={{ fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", lineHeight: "1.4", color: "#090" }}>
            {post.price} —
          </span>
          <p
            className="text-zinc-900 dark:text-white flex-1 min-w-0"
            style={{
              fontSize: "var(--text-body1)",
              fontWeight: "var(--font-weight-medium)",
              lineHeight: "1.4",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {post.title.length > 100 ? post.title.slice(0, 100) + "..." : post.title}
          </p>
        </div>
      )}

      {/* ── Meta + actions ── */}
      <div
        onClick={e => e.stopPropagation()}
        className="flex items-center gap-4 px-4 pb-2"
      >
        {/* LEFT: location · time (swapped to left) */}
        <div className="flex items-center gap-3 text-zinc-400 dark:text-zinc-500">
          <span className="flex items-center gap-1" style={{ fontSize: "11px" }}>
            <MapPin size={10} className="flex-shrink-0" />
            <span className="truncate" style={{ maxWidth: "100px" }}>
              {post.location}
            </span>
          </span>
          <span className="flex items-center gap-1" style={{ fontSize: "11px" }}>
            <Clock size={10} className="flex-shrink-0" />
            {post.timeAgo}
          </span>
        </div>

        {/* RIGHT: Heart · BookmarkPlus · Send (swapped to right, Repost removed) */}
        <div className="flex items-center gap-3 ml-auto">
          <button
            onClick={() => setLiked(v => !v)}
            className="flex items-center gap-1 transition-colors cursor-pointer group"
          >
            <Heart
              size={16}
              className={`transition-transform ${liked ? "fill-rose-500 text-rose-500" : "text-zinc-400 hover:text-rose-500"}`}
            />
            <span style={{ fontSize: "11px" }} className={liked ? "text-rose-500" : "text-zinc-400"}>
              {post.likes + (liked ? 1 : 0)}
            </span>
          </button>
          <button
            onClick={() => setBookmarked(v => !v)}
            className="transition-colors cursor-pointer"
            title="Save"
          >
            <Bookmark
              size={15}
              className={bookmarked
                ? "fill-zinc-700 text-zinc-700 dark:fill-zinc-200 dark:text-zinc-200"
                : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"}
            />
          </button>
          <button className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer" title="Share">
            <Send size={14} />
          </button>
        </div>
      </div>

      {/* ── Grey divider ── */}
      <div className="mx-4 border-t border-zinc-100 dark:border-zinc-800 mb-3" />

      {/* ── Title + price — below divider only when HAS photo ── */}
      {hasPhoto && (
        <div className="px-4 mb-2 flex items-start gap-2">
          <span className="flex-shrink-0" style={{ fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", lineHeight: "1.4", color: "#090" }}>
            {post.price} —
          </span>
          <p
            className="text-zinc-900 dark:text-white flex-1 min-w-0"
            style={{
              fontSize: "var(--text-body1)",
              fontWeight: "var(--font-weight-medium)",
              lineHeight: "1.4",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {post.title.length > 100 ? post.title.slice(0, 100) + "..." : post.title}
          </p>
        </div>
      )}

      {/* ── Caption ── */}
      <div className="px-4 pb-4">
        <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "12px", lineHeight: "1.6" }}>
          {post.caption}
        </p>
      </div>
    </article>
  );
}

// ─── Feed panel ───────────────────────────────────────────────────────────────
interface ListingsFeedProps {
  selectedItemId: string | null;
  onItemSelect: (id: string | null) => void;
  onPreviewChange?: (open: boolean) => void;
  onOpenDM?: (username: string, displayName: string, avatar: string, isLive: boolean, listingTitle?: string) => void;
}

export function ListingsFeed({ selectedItemId, onItemSelect, onPreviewChange, onOpenDM }: ListingsFeedProps) {
  const scrollRef   = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const [previewPostId,  setPreviewPostId ] = useState<string | null>(null);
  const [visibleCount,   setVisibleCount  ] = useState(INITIAL_COUNT);
  const [isLoadingMore,  setIsLoadingMore ] = useState(false);

  const allPosts  = ALL_LISTINGS.map(adaptToPost);
  const shownPosts = allPosts.slice(0, visibleCount);
  const hasMore   = visibleCount < allPosts.length;

  // Sync external pin selection → open preview
  useEffect(() => {
    if (selectedItemId === null) {
      setPreviewPostId(null);
    } else {
      setPreviewPostId(selectedItemId);
    }
  }, [selectedItemId]);

  // Infinite scroll sentinel
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
          setIsLoadingMore(true);
          setTimeout(() => {
            setVisibleCount(c => Math.min(c + BATCH_SIZE, allPosts.length));
            setIsLoadingMore(false);
          }, 600);
        }
      },
      { threshold: 0.1 }
    );
    if (sentinelRef.current) obs.observe(sentinelRef.current);
    return () => obs.disconnect();
  }, [hasMore, isLoadingMore, allPosts.length]);

  const selectedPost = allPosts.find(p => p.id === previewPostId) ?? null;

  const handleSelect = (post: Post) => {
    const alreadyOpen = previewPostId === post.id;
    if (alreadyOpen) {
      setPreviewPostId(null);
      onItemSelect(null);
      onPreviewChange?.(false);
    } else {
      setPreviewPostId(post.id);
      onItemSelect(post.id);
      onPreviewChange?.(true);
    }
  };

  const closePreview = () => {
    setPreviewPostId(null);
    onItemSelect(null);
    onPreviewChange?.(false);
  };

  return (
    <div style={{ display: "contents" }}>
      {/* ── Desktop: left panel ── */}
      <div
        className="hidden md:flex absolute z-[500] flex-col"
        style={{ left: 16, top: 16, bottom: 0, width: 307 }}
      >
        <div
          className="flex flex-col h-full bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 shadow-2xl overflow-hidden"
          style={{ borderRadius: 8 }}
        >
          <div ref={scrollRef} className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
            {shownPosts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                isSelected={previewPostId === post.id}
                onSelect={() => handleSelect(post)}
                onOpenDM={onOpenDM}
              />
            ))}

            {/* Infinite scroll sentinel */}
            <div ref={sentinelRef} className="flex justify-center py-6">
              {isLoadingMore && (
                <div className="flex items-center gap-2 text-zinc-400">
                  <Loader2 size={15} className="animate-spin" />
                  <span style={{ fontSize: "12px" }}>Loading more listings...</span>
                </div>
              )}
              {!hasMore && (
                <div className="text-center">
                  <p className="text-zinc-400 dark:text-zinc-600" style={{ fontSize: "12px" }}>
                    You're all caught up 🎉
                  </p>
                  <p className="text-zinc-300 dark:text-zinc-700 mt-1" style={{ fontSize: "11px" }}>
                    New listings appear as they are posted nearby
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Mobile: bottom sheet ── */}
      <div
        className="md:hidden absolute bottom-16 left-0 right-0 z-[500]"
        style={{ height: "65vh" }}
      >
        <div className="flex flex-col h-full bg-white dark:bg-zinc-950 border-t border-zinc-100 dark:border-zinc-800 rounded-t-2xl shadow-2xl">

          {/* Handle + header */}
          <div className="flex-shrink-0 pt-3 pb-2 px-4 border-b border-zinc-100 dark:border-zinc-800">
            <div className="w-8 h-1 bg-zinc-200 dark:bg-zinc-700 rounded-full mx-auto mb-3" />
            <div className="flex items-center justify-between">
              <div>
                <h2
                  className="font-medium text-zinc-900 dark:text-white"
                  style={{ fontSize: "clamp(16px, 1vw, 16px)" }}
                >
                  Listings
                </h2>
                <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "11px" }}>
                  <MapPin size={11} className="inline-block mr-1" />
                  Austin, TX · {ALL_LISTINGS.length} listings
                </p>
              </div>
            </div>
          </div>

          {/* Mobile feed */}
          <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
            {shownPosts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                isSelected={previewPostId === post.id}
                onSelect={() => handleSelect(post)}
                onOpenDM={onOpenDM}
              />
            ))}
            <div className="py-6 text-center">
              {isLoadingMore ? (
                <div className="flex items-center justify-center gap-2 text-zinc-400">
                  <Loader2 size={14} className="animate-spin" />
                  <span style={{ fontSize: "12px" }}>Loading...</span>
                </div>
              ) : !hasMore ? (
                <p className="text-zinc-300 dark:text-zinc-700" style={{ fontSize: "11px" }}>
                  You're all caught up 🎉
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* ── Desktop: floating preview ── */}
      {selectedPost && (
        <div
          className="hidden md:block absolute z-[600]"
          style={{
            left: 339,
            right: 16,
            top: 16,
            bottom: 16,
            width: 380,
            overflowY: "auto",
            scrollbarWidth: "thin",
            borderRadius: 8,
            animation: "previewFadeIn 0.18s ease",
          }}
        >
          <div
            className="overflow-hidden shadow-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 h-full"
            style={{ borderRadius: 8 }}
          >
            <PostCard
              post={selectedPost}
              isSelected
              onSelect={() => {}}
              mode="preview"
              onClose={closePreview}
            />
          </div>
        </div>
      )}

      {/* ── Mobile: preview overlay ── */}
      {selectedPost && (
        <div
          className="md:hidden absolute inset-0 z-[700] flex flex-col justify-end"
          style={{ background: "rgba(0,0,0,0.35)" }}
          onClick={closePreview}
        >
          <div
            className="rounded-t-2xl overflow-hidden shadow-2xl border-t border-zinc-100 dark:border-zinc-800"
            style={{
              maxHeight: "75vh",
              overflowY: "auto",
              scrollbarWidth: "none",
              animation: "previewSlideUp 0.2s ease",
            }}
            onClick={e => e.stopPropagation()}
          >
            <PostCard
              post={selectedPost}
              isSelected
              onSelect={() => {}}
              mode="preview"
              onClose={closePreview}
            />
          </div>
        </div>
      )}

      <style>{`
        @keyframes previewFadeIn {
          from { opacity: 0; transform: scale(0.97) translateY(6px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes previewSlideUp {
          from { transform: translateY(24px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        .group\/carousel:hover .carousel-nav {
          transform: translate(-50%, -50%) scale(1.75);
        }
        .group\/carousel:hover .carousel-nav:first-of-type {
          transform: translateY(-50%) scale(1.75);
        }
        @media (hover: none) {
          .carousel-nav { opacity: 1 !important; }
        }
      `}</style>
    </div>
  );
}