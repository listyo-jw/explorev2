import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  Repeat2,
  BookmarkPlus,
  Share2,
  MegaphoneOff,
  Flag,
  AlertTriangle,
} from "lucide-react";
import type { ListingItem } from "../listingsData";

interface ListingContextMenuProps {
  item: ListingItem;
  onClose: () => void;
  onRepost?: (item: ListingItem) => void;
  onToast: (msg: string, type?: "success" | "warn" | "danger") => void;
  /** When true, renders inline (absolute). When false (default), renders via portal at pos. */
  inline?: boolean;
  /** Required when inline=false. Portal anchor position. */
  pos?: { top: number; left: number };
}

/** The menu buttons — shared between CardMenu (portal) and ListingDetail (inline). */
function MenuItems({
  item,
  onClose,
  onRepost,
  onToast,
}: Omit<ListingContextMenuProps, "inline" | "pos">) {
  const options: {
    label: string;
    icon: React.ElementType;
    action: () => void;
    danger?: boolean;
  }[] = [
    {
      label: "Re-post",
      icon: Repeat2,
      action: () => {
        onRepost?.(item);
        onToast(
          `Re-posted "${item.title.slice(0, 40)}${item.title.length > 40 ? "…" : ""}" to your feed!`
        );
        onClose();
      },
    },
    {
      label: "Save for later",
      icon: BookmarkPlus,
      action: () => {
        onToast(
          `"${item.title.slice(0, 40)}${item.title.length > 40 ? "…" : ""}" saved for later!`
        );
        onClose();
      },
    },
    {
      label: "Share",
      icon: Share2,
      action: () => {
        navigator.clipboard
          ?.writeText(`https://listyo.app/listing/${item.id}`)
          .catch(() => {});
        onToast("Link copied to clipboard!");
        onClose();
      },
    },
    {
      label: `Mute ${item.displayName}`,
      icon: MegaphoneOff,
      action: () => {
        onToast(
          `You muted ${item.displayName} — you won't see their listings in your feed.`,
          "warn"
        );
        onClose();
      },
    },
    {
      label: "Flag listing",
      icon: Flag,
      action: () => {
        onToast(
          "Listing flagged for review — our team will take a look.",
          "warn"
        );
        onClose();
      },
    },
    {
      label: "Report an issue",
      icon: AlertTriangle,
      danger: true,
      action: () => {
        onToast("User reported. Thanks for keeping Listyo safe.", "danger");
        onClose();
      },
    },
  ];

  return (
    <div style={{ display: "contents" }}>
      {options.map((opt, i) => (
        <button
          key={opt.label}
          onClick={(e) => {
            e.stopPropagation();
            opt.action();
          }}
          className={`w-full flex items-center gap-2.5 px-4 py-2.5 transition-colors text-left ${
            i > 0 ? "border-t border-zinc-100 dark:border-zinc-800" : ""
          } ${
            opt.danger
              ? "text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
              : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
          }`}
          style={{ fontSize: "13px", fontFamily: "var(--font-family-base)" }}
        >
          <opt.icon size={14} className="flex-shrink-0" />
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Portal variant — floats at a fixed screen position (used by CardMenu in feed layouts).
 * Closes after 1 second of inactivity when the cursor leaves the menu.
 */
export function ListingContextMenuPortal({
  item,
  pos,
  onClose,
  onRepost,
  onToast,
}: Required<Pick<ListingContextMenuProps, "pos">> &
  Omit<ListingContextMenuProps, "inline" | "pos"> & {
    pos: { top: number; left: number };
  }) {
  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node))
        onClose();
    };
    const t = setTimeout(
      () => document.addEventListener("mousedown", handler),
      50
    );
    return () => {
      clearTimeout(t);
      document.removeEventListener("mousedown", handler);
    };
  }, []);

  // Start close timer immediately on mount — cancelled if pointer enters the menu
  useEffect(() => {
    closeTimeoutRef.current = setTimeout(onClose, 500);
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  const safeTop = Math.min(pos.top, window.innerHeight - 260);
  const safeLeft = Math.max(8, Math.min(pos.left, window.innerWidth - 196));

  return createPortal(
    <div
      ref={menuRef}
      onMouseEnter={() => {
        // Cancel pending close when cursor re-enters
        if (closeTimeoutRef.current) {
          clearTimeout(closeTimeoutRef.current);
          closeTimeoutRef.current = null;
        }
      }}
      onMouseLeave={() => {
        // Close after 500ms of inactivity outside the menu
        closeTimeoutRef.current = setTimeout(onClose, 500);
      }}
      className="fixed z-[9999] w-44 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-2xl overflow-hidden"
      style={{
        top: safeTop,
        left: safeLeft,
        animation: "previewFadeIn 0.12s ease",
        borderRadius: "8px",
      }}
    >
      <MenuItems
        item={item}
        onClose={onClose}
        onRepost={onRepost}
        onToast={onToast}
      />
    </div>,
    document.body
  );
}

/**
 * Inline variant — renders as an absolute dropdown inside a relative container
 * (used by ListingDetail). Closes after 1 second when the cursor leaves the menu.
 * anchor="left" → opens below-left of the trigger (default "right" = below-right).
 */
export function ListingContextMenuInline({
  item,
  onClose,
  onRepost,
  onToast,
  anchor = "right",
}: Omit<ListingContextMenuProps, "inline" | "pos"> & { anchor?: "left" | "right" }) {
  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node))
        onClose();
    };
    const t = setTimeout(
      () => document.addEventListener("mousedown", handler),
      50
    );
    return () => {
      clearTimeout(t);
      document.removeEventListener("mousedown", handler);
    };
  }, []);

  // Start close timer immediately on mount — cancelled if pointer enters the menu
  useEffect(() => {
    closeTimeoutRef.current = setTimeout(onClose, 500);
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  return (
    <div
      ref={menuRef}
      onMouseEnter={() => {
        if (closeTimeoutRef.current) {
          clearTimeout(closeTimeoutRef.current);
          closeTimeoutRef.current = null;
        }
      }}
      onMouseLeave={() => {
        closeTimeoutRef.current = setTimeout(onClose, 500);
      }}
      className={`absolute ${anchor === "left" ? "left-0" : "right-0"} top-full mt-1 w-48 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-lg z-50 overflow-hidden`}
      style={{ borderRadius: "8px", animation: "previewFadeIn 0.12s ease" }}
    >
      <MenuItems
        item={item}
        onClose={onClose}
        onRepost={onRepost}
        onToast={onToast}
      />
    </div>
  );
}