import { useState, useEffect, useMemo } from "react";
import { Sidebar } from "./components/Sidebar";
import { MobileNav } from "./components/MobileNav";
import { MapView } from "./components/MapView";
import { FloatingSearch } from "./components/FloatingSearch";
import { ListingsFeed } from "./components/ListingsFeed";
import { HomeView } from "./components/HomeView";
import { HomeFeed } from "./components/HomeFeed";
import { HomeHero } from "./components/HomeHero";
import { ProfileDashboard } from "./components/ProfileDashboard";
import { Explore2Feed } from "./components/Explore2Feed";
import { Explore3Feed } from "./components/Explore3Feed";
import { FloatingChat } from "./components/FloatingChat";
import { CreateListingView } from "./components/CreateListingView";
import { MessagesView } from "./components/MessagesView";
import { ALL_LISTINGS, ListingItem } from "./components/listingsData";
import { INITIAL_CONVERSATIONS, Conversation, ChatMessage } from "./components/chatData";
import { SavedView } from "./components/SavedView";
import { ReferralsDashboard } from "./components/ReferralsDashboard";
import { DocumentationView } from "./components/DocumentationView";

// ── Standalone docs page (new tab) ───────────────────────────────────────────
function DocsApp() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white">
      <DocumentationView standalone />
    </div>
  );
}

// ── Main app ──────────────────────────────────────────────────────────────────
interface RepostedItem {
  id: string;
  listing: ListingItem;
  repostedAt: Date;
}

function MainApp() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode,         setDarkMode        ] = useState(false);
  const [activeNav,        setActiveNav       ] = useState("explore2");
  const [locationValue,    setLocationValue   ] = useState("Austin Metro Area");

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [previewOpen,    setPreviewOpen    ] = useState(false);

  // ── Repost state ─────────────────────────────────────────────────────────
  const [repostedItems, setRepostedItems] = useState<RepostedItem[]>([]);

  const handleRepost = (item: ListingItem) => {
    const newRepost: RepostedItem = {
      id: `repost-${item.id}-${Date.now()}`,
      listing: item,
      repostedAt: new Date(),
    };
    setRepostedItems(prev => [newRepost, ...prev]);
    setActiveNav("activity");
  };

  // ── Created listings state ───────────────────────────────────────────────
  const [createdListings, setCreatedListings] = useState<ListingItem[]>([]);

  const handleCreateListing = (listing: ListingItem) => {
    setCreatedListings(prev => [listing, ...prev]);
    setActiveNav("activity");
  };

  // ── Messaging state ──────────────────────────────────────────────────────
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [dmConvId, setDmConvId] = useState<string | null>(null);

  const totalUnread = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations]
  );

  const handleOpenDM = (
    username: string,
    displayName: string,
    avatarUrl: string,
    isLive: boolean,
    listingTitle?: string,
    listingContext?: { itemId: string; price: number; imageUrl: string },
    initialMessage?: string
  ) => {
    const draftMessage = initialMessage || (listingTitle
      ? `Is this still available?`
      : undefined);

    const itemContext = listingContext && listingTitle
      ? {
          itemId: listingContext.itemId,
          title: listingTitle,
          price: listingContext.price,
          imageUrl: listingContext.imageUrl,
        }
      : undefined;

    const existing = conversations.find(c =>
      c.userId === username ||
      c.userHandle === `@${username}` ||
      c.userName.toLowerCase() === displayName.toLowerCase()
    );
    if (existing) {
      setConversations(prev =>
        prev.map(c => c.id === existing.id ? { ...c, draftMessage, itemContext: itemContext || c.itemContext } : c)
      );
      setDmConvId(existing.id);
      return;
    }
    const newId = `conv-${username}-${Date.now()}`;
    const newConv: Conversation = {
      id:          newId,
      userId:      username,
      userName:    displayName,
      userHandle:  `@${username}`,
      userAvatar:  avatarUrl,
      isLive,
      unreadCount: 0,
      messages:    [],
      draftMessage,
      itemContext,
    };
    setConversations(prev => [newConv, ...prev]);
    setDmConvId(newId);
  };

  const handleSendMessage = (convId: string, text: string) => {
    setConversations(prev =>
      prev.map(conv => {
        if (conv.id !== convId) return conv;
        const newMsg: ChatMessage = {
          id:        `msg-${Date.now()}`,
          senderId:  "me",
          text,
          timestamp: new Date(),
          read:      true,
        };
        return {
          ...conv,
          messages:    [...conv.messages, newMsg],
          lastMessage: newMsg,
          draftMessage: undefined,
        };
      })
    );
  };

  const handleMarkRead = (convId: string) => {
    setConversations(prev =>
      prev.map(conv =>
        conv.id === convId
          ? { ...conv, unreadCount: 0, messages: conv.messages.map(m => ({ ...m, read: true })) }
          : conv
      )
    );
  };

  useEffect(() => {
    const update = () => setSidebarCollapsed(window.innerWidth < 1024);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const isMapView   = activeNav === "listings";
  const isListings  = activeNav === "listings";
  const isHome      = activeNav === "home";
  const isActivity  = activeNav === "activity";
  const isProfile   = activeNav === "profile";
  const isExplore2  = activeNav === "explore2";
  const isExplore3  = activeNav === "explore3";
  const isCreate    = activeNav === "create";
  const isMessages  = activeNav === "messages";
  const isSaved     = activeNav === "saved";
  const isRecents   = activeNav === "recents";
  const isReferrals = activeNav === "referrals";

  const listingPins = ALL_LISTINGS.map(item => ({
    id:    item.id,
    lat:   item.lat,
    lng:   item.lng,
    price: item.price,
  }));

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      {/* Sidebar hidden */}

      <div className="hidden md:flex h-full">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(c => !c)}
          activeNav={activeNav}
          onNavChange={nav => {
            setActiveNav(nav);
            if (nav !== "listings") setSelectedItemId(null);
          }}
          darkMode={darkMode}
          onDarkModeToggle={() => setDarkMode(d => !d)}
          messagesUnread={totalUnread}
          locationValue={locationValue}
          onLocationChange={setLocationValue}
        />
      </div>

      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <main className={`flex-1 ${isMapView || isExplore2 || isExplore3 || isCreate || isMessages || isSaved || isRecents || isReferrals || isHome ? "overflow-hidden relative" : "overflow-y-auto"} ${!isMapView && !isHome && !isExplore2 && !isExplore3 && !isCreate ? "bg-zinc-50 dark:bg-zinc-950" : ""}`}>
          {isMapView ? (
            <>
              <MapView
                darkMode={darkMode}
                hideInternalPanel={isListings}
                previewOpen={previewOpen}
                listingPins={listingPins}
                selectedPinId={selectedItemId}
                hoveredPinId={null}
                onPinSelect={setSelectedItemId}
              />
              {isListings && (
                <FloatingSearch feedOpen={isListings} previewOpen={previewOpen} />
              )}
              {isListings && (
                <ListingsFeed
                  selectedItemId={selectedItemId}
                  onItemSelect={setSelectedItemId}
                  onPreviewChange={setPreviewOpen}
                  onOpenDM={handleOpenDM}
                />
              )}
            </>
          ) : isHome ? (
            <HomeView
              repostedItems={repostedItems}
              createdListings={createdListings}
              onRepost={handleRepost}
              onOpenDM={handleOpenDM}
            />
          ) : isActivity ? (
            <HomeHero />
          ) : isProfile ? (
            <ProfileDashboard />
          ) : isExplore2 ? (
            <Explore2Feed darkMode={darkMode} onOpenDM={handleOpenDM} onRepost={handleRepost} />
          ) : isExplore3 ? (
            <Explore3Feed darkMode={darkMode} />
          ) : isCreate ? (
            <CreateListingView onCreateListing={handleCreateListing} />
          ) : isMessages ? (
            <MessagesView
              conversations={conversations}
              onSendMessage={handleSendMessage}
              onMarkRead={handleMarkRead}
            />
          ) : isSaved ? (
            <SavedView mode="saved" onOpenDM={handleOpenDM} />
          ) : isRecents ? (
            <SavedView mode="recents" onOpenDM={handleOpenDM} />
          ) : isReferrals ? (
            <ReferralsDashboard />
          ) : null}
        </main>
      </div>

      <MobileNav
        activeNav={activeNav}
        onNavChange={setActiveNav}
        messagesUnread={totalUnread}
      />

      <FloatingChat
        conversations={conversations}
        onSendMessage={handleSendMessage}
        onMarkRead={handleMarkRead}
        totalUnread={totalUnread}
        onOpenFullPage={() => setActiveNav("messages")}
        hide={isMessages}
        openDMConvId={dmConvId}
        onDMOpened={() => setDmConvId(null)}
      />
    </div>
  );
}

// ── Root: decides which app to render based on URL ────────────────────────────
export default function App() {
  const isDocsStandalone = new URLSearchParams(window.location.search).get("docs") === "1";
  return isDocsStandalone ? <DocsApp /> : <MainApp />;
}