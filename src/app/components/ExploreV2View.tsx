/**
 * ExploreV2View — Explore v2 (route: "explore-v2"), prototype.
 *
 * Same listings panel as ExploreView, but the map is Mapbox GL with every
 * Austin neighborhood drawn as a polygon (outlined on hover and when
 * selected), the "Neighborhoods" picker, and the 30-mile market radius.
 */
import { ListingsScrollPanel } from "./ListingsScrollPanel";
import { FloatingJoinButton }  from "./ui/FloatingJoinButton";
import type { ListingItem }    from "./listingsData";

const ALL_IDS = Array.from({ length: 46 }, (_, i) => String(46 - i));

interface ExploreV2ViewProps {
  onOpenDM?: (
    username: string, displayName: string, avatar: string, isLive: boolean, listingTitle?: string,
    listingContext?: { itemId: string; price: number; imageUrl: string }, initialMessage?: string
  ) => void;
  onRepost?: (item: ListingItem) => void;
  darkMode?: boolean;
  navResetKey?: number;
}

export function ExploreV2View({ onOpenDM, onRepost, darkMode, navResetKey }: ExploreV2ViewProps) {
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: "var(--background)" }}>
      <FloatingJoinButton />
      <div className="flex-1 min-h-0">
        <ListingsScrollPanel
          ids={ALL_IDS}
          viewTitle="Explore"
          onOpenDM={onOpenDM}
          onRepost={onRepost}
          darkMode={darkMode}
          navResetKey={navResetKey}
          mapEngine="mapbox"
        />
      </div>
    </div>
  );
}
