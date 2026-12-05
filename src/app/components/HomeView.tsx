import { HomeFeed } from "./HomeFeed";
import { FloatingJoinButton } from "./ui/FloatingJoinButton";
import type { ListingItem } from "./listingsData";

interface HomeViewProps {
  repostedItems?: any[];
  createdListings?: ListingItem[];
  onRepost?: (item: ListingItem) => void;
  onOpenDM?: (username: string, displayName: string, avatar: string, isLive: boolean, listingTitle?: string) => void;
}

export function HomeView({ repostedItems, createdListings, onRepost, onOpenDM }: HomeViewProps) {
  return (
    <div className="h-full flex flex-col bg-white dark:bg-zinc-950">
      {/* ── Floating Join / Sign In button (shared, fixed top-right) ── */}
      <FloatingJoinButton />

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <HomeFeed
          repostedItems={repostedItems}
          createdListings={createdListings}
          onRepost={onRepost}
          onOpenDM={onOpenDM}
        />
      </div>
    </div>
  );
}