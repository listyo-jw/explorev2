/**
 * ExploreView — the canonical "Explore" view (route: "explore").
 *
 * Renders a guest join-banner followed by the full ListingsScrollPanel
 * with all 46 listings. The banner uses the shared JoinSignInButton so
 * styling stays consistent with Home and Places.
 *
 * Nav ID mapping:
 *   "explore" → ExploreView → ListingsScrollPanel (all 46 IDs)
 */
import { ListingsScrollPanel } from "./ListingsScrollPanel";
import { FloatingJoinButton }  from "./ui/FloatingJoinButton";
import type { ListingItem }    from "./listingsData";

// All 46 listing IDs in default order (most-recent first).
const ALL_IDS = [
  "46","45","44","43","42","41","40","39","38","37",
  "36","35","34","33","32","31","30","29","28","27",
  "26","25","24","23","22","21","20","19","18","17",
  "16","15","14","13","12","11","10","9","8","7",
  "6","5","4","3","2","1",
];

interface ExploreViewProps {
  onOpenDM?: (
    username: string,
    displayName: string,
    avatar: string,
    isLive: boolean,
    listingTitle?: string,
    listingContext?: { itemId: string; price: number; imageUrl: string },
    initialMessage?: string
  ) => void;
  onRepost?: (item: ListingItem) => void;
  darkMode?: boolean;
  navResetKey?: number;
}

export function ExploreView({ onOpenDM, onRepost, darkMode, navResetKey }: ExploreViewProps) {
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: "var(--background)" }}>
      {/* ── Floating Join / Sign In button (shared, fixed top-right) ── */}
      <FloatingJoinButton />

      {/* ── Listings panel fills all space (unchanged) ── */}
      <div className="flex-1 min-h-0">
        <ListingsScrollPanel
          ids={ALL_IDS}
          viewTitle="Explore"
          onOpenDM={onOpenDM}
          onRepost={onRepost}
          darkMode={darkMode}
          navResetKey={navResetKey}
        />
      </div>
    </div>
  );
}