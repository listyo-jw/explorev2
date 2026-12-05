/**
 * AppContext.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for all shared app state.
 * Navigation is intentionally NOT here — route components own navigation
 * via useNavigate() so state stays pure and testable.
 */
import {
  createContext,
  useContext,
  useState,
  useMemo,
  useEffect,
  type ReactNode,
} from "react";
import {
  INITIAL_CONVERSATIONS,
  type Conversation,
  type ChatMessage,
} from "./components/chatData";
import type { ListingItem } from "./components/listingsData";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface RepostedItem {
  id: string;
  listing: ListingItem;
  repostedAt: Date;
}

// Positional signature — matches all view components' onOpenDM prop type
export type OpenDMFn = (
  username: string,
  displayName: string,
  avatarUrl: string,
  isLive: boolean,
  listingTitle?: string,
  listingContext?: { itemId: string; price: number; imageUrl: string },
  initialMessage?: string,
) => void;

interface AppContextValue {
  // ── UI preferences ───────────────────────────────────────────────────────
  darkMode: boolean;
  setDarkMode: (v: boolean | ((prev: boolean) => boolean)) => void;

  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean | ((prev: boolean) => boolean)) => void;

  locationValue: string;
  setLocationValue: (v: string) => void;

  notificationsUnread: number;

  // ── Nav reset signal ──────────────────────────────────────────────────────
  /** Increments every time the user taps a nav item — components watch this
   *  to flush ephemeral UI state (search overlay, filters, etc.) back to defaults. */
  navResetKey: number;
  triggerNavReset: () => void;

  // ── Map / listing selection ───────────────────────────────────────────────
  selectedItemId: string | null;
  setSelectedItemId: (id: string | null) => void;

  previewOpen: boolean;
  setPreviewOpen: (v: boolean) => void;

  // ── Repost ────────────────────────────────────────────────────────────────
  repostedItems: RepostedItem[];
  handleRepost: (item: ListingItem) => void;

  // ── Created listings ──────────────────────────────────────────────────────
  createdListings: ListingItem[];
  handleCreateListing: (listing: ListingItem) => void;

  // ── Messaging ─────────────────────────────────────────────────────────────
  conversations: Conversation[];
  totalUnread: number;
  dmConvId: string | null;
  setDmConvId: (id: string | null) => void;
  handleOpenDM: OpenDMFn;
  handleSendMessage: (convId: string, text: string) => void;
  handleMarkRead: (convId: string) => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AppContext = createContext<AppContextValue | null>(null);

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within <AppProvider>");
  return ctx;
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: ReactNode }) {
  // ── UI preferences ─────────────────────────────────────────────────────────
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [locationValue, setLocationValue] = useState("Austin Metro Area");
  const [notificationsUnread] = useState(3); // issue #6: hardcoded — future work

  // ── Nav reset signal ──────────────────────────────────────────────────────
  const [navResetKey, setNavResetKey] = useState(0);
  const triggerNavReset = () => setNavResetKey(prev => prev + 1);

  // ── Dark mode side-effect ──────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  // ── Sidebar auto-collapse on small screens ─────────────────────────────────
  useEffect(() => {
    const update = () => setSidebarCollapsed(window.innerWidth < 1280);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // ── Map / listing selection ─────────────────────────────────────────────────
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  // ── Repost ──────────────────────────────────────────────────────────────────
  const [repostedItems, setRepostedItems] = useState<RepostedItem[]>([]);

  const handleRepost = (item: ListingItem) => {
    setRepostedItems(prev => [
      { id: `repost-${item.id}-${Date.now()}`, listing: item, repostedAt: new Date() },
      ...prev,
    ]);
    // Navigation after repost is handled by the calling route component
  };

  // ── Created listings ────────────────────────────────────────────────────────
  const [createdListings, setCreatedListings] = useState<ListingItem[]>([]);

  const handleCreateListing = (listing: ListingItem) => {
    setCreatedListings(prev => [listing, ...prev]);
    // Navigation after creation is handled by the calling route component
  };

  // ── Messaging ───────────────────────────────────────────────────────────────
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [dmConvId, setDmConvId] = useState<string | null>(null);

  const totalUnread = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations],
  );

  const handleOpenDM: OpenDMFn = (
    username,
    displayName,
    avatarUrl,
    isLive,
    listingTitle,
    listingContext,
    initialMessage,
  ) => {
    const draftMessage = initialMessage
      ? undefined
      : listingTitle
      ? "Is this still available?"
      : undefined;

    const sentMsg: ChatMessage | undefined = initialMessage
      ? {
          id: `msg-${Date.now()}`,
          senderId: "me",
          text: initialMessage,
          timestamp: new Date(),
          read: true,
        }
      : undefined;

    const itemContext =
      listingContext && listingTitle
        ? {
            itemId: listingContext.itemId,
            title: listingTitle,
            price: listingContext.price,
            imageUrl: listingContext.imageUrl,
          }
        : undefined;

    const existing = conversations.find(
      c =>
        c.userId === username ||
        c.userHandle === `@${username}` ||
        c.userName.toLowerCase() === displayName.toLowerCase(),
    );

    if (existing) {
      setConversations(prev =>
        prev.map(c => {
          if (c.id !== existing.id) return c;
          const messages = sentMsg ? [...c.messages, sentMsg] : c.messages;
          return {
            ...c,
            messages,
            lastMessage: sentMsg ?? c.lastMessage,
            draftMessage,
            itemContext: itemContext || c.itemContext,
          };
        }),
      );
      setDmConvId(existing.id);
      return;
    }

    const newId = `conv-${username}-${Date.now()}`;
    const newConv: Conversation = {
      id: newId,
      userId: username,
      userName: displayName,
      userHandle: `@${username}`,
      userAvatar: avatarUrl,
      isLive,
      unreadCount: 0,
      messages: sentMsg ? [sentMsg] : [],
      lastMessage: sentMsg,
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
          id: `msg-${Date.now()}`,
          senderId: "me",
          text,
          timestamp: new Date(),
          read: true,
        };
        return {
          ...conv,
          messages: [...conv.messages, newMsg],
          lastMessage: newMsg,
          draftMessage: undefined,
        };
      }),
    );
  };

  const handleMarkRead = (convId: string) => {
    setConversations(prev =>
      prev.map(conv =>
        conv.id === convId
          ? { ...conv, unreadCount: 0, messages: conv.messages.map(m => ({ ...m, read: true })) }
          : conv,
      ),
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────

  const value: AppContextValue = {
    darkMode,
    setDarkMode,
    sidebarCollapsed,
    setSidebarCollapsed,
    locationValue,
    setLocationValue,
    notificationsUnread,
    navResetKey,
    triggerNavReset,
    selectedItemId,
    setSelectedItemId,
    previewOpen,
    setPreviewOpen,
    repostedItems,
    handleRepost,
    createdListings,
    handleCreateListing,
    conversations,
    totalUnread,
    dmConvId,
    setDmConvId,
    handleOpenDM,
    handleSendMessage,
    handleMarkRead,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}