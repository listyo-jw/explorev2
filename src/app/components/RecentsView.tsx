/**
 * RecentsView — displays the user's recently viewed listings.
 *
 * Pure wrapper around ListingsScrollPanel with RECENT_IDS hardcoded.
 * Fully independent from SavedView — no shared `mode` prop.
 */
import { ListingsScrollPanel } from "./ListingsScrollPanel";
import { ListingItem } from "./listingsData";

const RECENT_IDS = ["39","38","37","36","35","34","33","32","31","30","29","28","27","26","25","24"];

interface RecentsViewProps {
  onOpenDM?: (username: string, displayName: string, avatar: string, isLive: boolean, listingTitle?: string, listingContext?: { itemId: string; price: number; imageUrl: string }, initialMessage?: string) => void;
  onRepost?: (item: ListingItem) => void;
  darkMode?: boolean;
  navResetKey?: number;
}

export function RecentsView({ onOpenDM, onRepost, darkMode, navResetKey }: RecentsViewProps) {
  return (
    <ListingsScrollPanel
      ids={RECENT_IDS}
      viewTitle="Recents"
      onOpenDM={onOpenDM}
      onRepost={onRepost}
      darkMode={darkMode}
      navResetKey={navResetKey}
    />
  );
}
