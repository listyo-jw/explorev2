/**
 * SavedView — displays the user's saved listings.
 *
 * Pure wrapper around ListingsScrollPanel with SAVED_IDS hardcoded.
 * No `mode` prop — this component has one job.
 */
import { ListingsScrollPanel } from "./ListingsScrollPanel";
import { ListingItem } from "./listingsData";

const SAVED_IDS = ["1","3","5","7","9","11","13","15","17","19","21","23","25","27","29","31"];

interface SavedViewProps {
  onOpenDM?: (username: string, displayName: string, avatar: string, isLive: boolean, listingTitle?: string, listingContext?: { itemId: string; price: number; imageUrl: string }, initialMessage?: string) => void;
  onRepost?: (item: ListingItem) => void;
  darkMode?: boolean;
  navResetKey?: number;
}

export function SavedView({ onOpenDM, onRepost, darkMode, navResetKey }: SavedViewProps) {
  return (
    <ListingsScrollPanel
      ids={SAVED_IDS}
      viewTitle="Saved"
      onOpenDM={onOpenDM}
      onRepost={onRepost}
      darkMode={darkMode}
      navResetKey={navResetKey}
    />
  );
}
