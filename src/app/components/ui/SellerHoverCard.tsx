import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { MapPin } from "lucide-react";
import { ListingItem, ALL_LISTINGS, getPrivacyLocation } from "../listingsData";

// ─── Shared constants ────────────────────────────────────────────────────────

export const STATUS_DOT: Record<string, string> = {
  online:  "#10b981",
  offline: "#9ca3af",
  syncing: "#f59e0b",
};

const USER_BIOS = [
  "Local seller based in Austin. Love finding good deals and passing them on!",
  "Decluttering and selling quality items. Fast shipping & great prices.",
  "Vintage enthusiast — everything from mid-century to modern.",
  "Student selling textbooks, gear, and more. DM for bundles!",
  "Professional reseller. Authenticated items only. 5★ seller.",
  "Minimalist lifestyle — selling things I no longer need.",
];

// ─── Props ───────────────────────────────────────────────────────────────────

export interface SellerHoverCardProps {
  item: ListingItem;
  followedUsers: Set<string>;
  onFollowToggle: (username: string) => void;
  onOpenDM?: (
    username: string,
    displayName: string,
    avatar: string,
    isLive: boolean,
    listingTitle?: string
  ) => void;
  children: React.ReactNode;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function SellerHoverCard({
  item,
  followedUsers,
  onFollowToggle,
  onOpenDM,
  children,
}: SellerHoverCardProps) {
  const [visible, setVisible] = useState(false);
  const [cursor, setCursor]   = useState({ x: 0, y: 0 });
  const showTimer = useRef<ReturnType<typeof setTimeout>>();
  const hideTimer = useRef<ReturnType<typeof setTimeout>>();

  const isFollowing  = followedUsers.has(item.username);
  const listingCount = ALL_LISTINGS.filter(l => l.username === item.username).length;
  const soldCount    = ((item.username.charCodeAt(0) * 3 + (item.username.charCodeAt(1) || 5)) % 28) + 4;
  const ratingNum    = 3.6 + (item.username.charCodeAt(0) % 14) / 10;
  const rating       = ratingNum.toFixed(1);
  const bio          = USER_BIOS[item.username.charCodeAt(0) % USER_BIOS.length];
  const dotColor     = item.status ? STATUS_DOT[item.status] : null;

  const CARD_W = 240;
  const CARD_H = 242;

  const show = (e: React.MouseEvent) => {
    const x = e.clientX;
    const y = e.clientY;
    clearTimeout(hideTimer.current);
    showTimer.current = setTimeout(() => {
      setCursor({ x, y });
      setVisible(true);
    }, 350);
  };

  const hide = () => {
    clearTimeout(showTimer.current);
    hideTimer.current = setTimeout(() => setVisible(false), 250);
  };

  const cardLeft = Math.min(cursor.x + 14, window.innerWidth  - CARD_W - 8);
  const cardTop  = Math.min(window.innerHeight - CARD_H - 8, cursor.y + 8 - 60);

  return (
    <div onMouseEnter={show} onMouseLeave={hide} className="inline-flex">
      {children}

      {visible && createPortal(
        <div
          onMouseEnter={() => clearTimeout(hideTimer.current)}
          onMouseLeave={hide}
          className="fixed z-[9999] w-60 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-2xl overflow-hidden"
          style={{
            borderRadius: "var(--border-radius-lg, 8px)",
            top:  cardTop,
            left: cardLeft,
            animation: "previewFadeIn 0.2s ease-out",
            fontFamily: "var(--font-family-base)",
          }}
        >
          {/* Header */}
          <div className="flex items-center gap-2.5 px-4 pt-4 pb-2">
            <div className="relative flex-shrink-0">
              <img
                src={item.avatarUrl}
                alt={item.displayName}
                className="w-10 h-10 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  hide();
                  onOpenDM?.(item.username, item.displayName, item.avatarUrl, item.status === "online");
                }}
              />
              {dotColor && (
                <span
                  className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-zinc-900"
                  style={{ backgroundColor: dotColor }}
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p
                className="text-zinc-900 dark:text-white truncate"
                style={{ fontSize: "13px", fontFamily: "var(--font-family-base)" }}
              >
                {item.displayName}
              </p>
              <p
                className="text-zinc-400 truncate"
                style={{ fontSize: "11px", fontFamily: "var(--font-family-base)" }}
              >
                {item.joinedDate}
              </p>
              <p
                className="text-zinc-400 truncate flex items-center gap-0.5"
                style={{ fontSize: "11px", fontFamily: "var(--font-family-base)" }}
              >
                <MapPin size={9} className="flex-shrink-0" />
                {item.hideAddress ? getPrivacyLocation(item.id) : item.location}
              </p>
            </div>
          </div>

          {/* Bio */}
          <p
            className="px-4 pb-3 text-zinc-500 dark:text-zinc-400"
            style={{ fontSize: "12px", lineHeight: "1.5", fontFamily: "var(--font-family-base)" }}
          >
            {bio}
          </p>

          {/* Stats row */}
          <div className="flex border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex-1 text-center py-2.5 border-r border-zinc-100 dark:border-zinc-800">
              <p className="text-zinc-900 dark:text-white" style={{ fontSize: "13px" }}>{listingCount}</p>
              <p className="text-zinc-400" style={{ fontSize: "10px" }}>Listings</p>
            </div>
            <div className="flex-1 text-center py-2.5">
              <p className="text-zinc-900 dark:text-white" style={{ fontSize: "13px" }}>{soldCount}</p>
              <p className="text-zinc-400" style={{ fontSize: "10px" }}>Sold</p>
            </div>
          </div>

          {/* Follow / Unfollow */}
          <div className="px-4 py-3 border-t border-zinc-100 dark:border-zinc-800">
            <button
              onClick={(e) => { e.stopPropagation(); onFollowToggle(item.username); }}
              className={`w-full py-2 transition-colors ${
                isFollowing
                  ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400"
                  : "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-zinc-700 dark:hover:bg-zinc-200"
              }`}
              style={{ fontSize: "12px", borderRadius: "8px", fontFamily: "var(--font-family-base)" }}
            >
              {isFollowing ? "Unfollow" : "Follow"}
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}