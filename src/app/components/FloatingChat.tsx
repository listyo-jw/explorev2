import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Search, Send, ArrowLeft, Circle, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Conversation, ChatMessage } from "./chatData";

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatTime(d: Date): string {
  const diff  = Date.now() - d.getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)   return "now";
  if (mins < 60)  return `${mins}m`;
  if (hours < 24) return `${hours}h`;
  if (days  < 7)  return `${days}d`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function formatFull(d: Date): string {
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

// ── Mini thread ───────────────────────────────────────────────────────────────

function MiniThread({
  conv,
  onBack,
  onSend,
  onMarkRead,
  onClose,
}: {
  conv: Conversation;
  onBack: () => void;
  onSend: (text: string) => void;
  onMarkRead: () => void;
  onClose: () => void;
}) {
  const [input, setInput] = useState(conv.draftMessage ?? "");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onMarkRead();
    inputRef.current?.focus();
  }, [conv.id]);

  useEffect(() => {
    setInput(conv.draftMessage ?? "");
  }, [conv.draftMessage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "auto" });
  }, [conv.messages.length]);

  const handleSend = () => {
    const t = input.trim();
    if (!t) return;
    onSend(t);
    setInput("");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Mini header */}
      <div className="flex items-center gap-2.5 px-3 py-2.5 border-b border-zinc-100 dark:border-zinc-800 flex-shrink-0">
        <button
          onClick={onBack}
          className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="relative flex-shrink-0">
          <img src={conv.userAvatar} alt={conv.userName} className="w-8 h-8 rounded-full object-cover" />
          {conv.isLive && (
            <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-950" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-zinc-900 dark:text-white truncate" style={{ fontSize: "14px", fontFamily: "var(--font-family-base)" }}>
            {conv.userName}
          </p>
          {conv.userCity ? (
            <p className="text-zinc-500 dark:text-zinc-400 flex items-center gap-1" style={{ fontSize: "11px", fontFamily: "var(--font-family-base)" }}>
              <MapPin size={10} /> {conv.userCity}
            </p>
          ) : conv.isLive ? (
            <p className="text-emerald-500 flex items-center gap-1" style={{ fontSize: "11px", fontFamily: "var(--font-family-base)" }}>
              <Circle size={6} className="fill-emerald-500" /> Online
            </p>
          ) : null}
        </div>
        {/* Close button */}
        <button
          onClick={onClose}
          className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          aria-label="Close chat"
        >
          <X size={18} />
        </button>
      </div>

      {/* Listing context */}
      {conv.itemContext && (
        <div className="mx-3 mt-2 mb-1 flex items-center gap-2 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-lg p-2">
          <img
            src={conv.itemContext.imageUrl}
            alt={conv.itemContext.title}
            className="w-10 h-10 rounded-md object-cover flex-shrink-0"
          />
          <div className="min-w-0">
            <p className="text-zinc-700 dark:text-zinc-300 truncate" style={{ fontSize: "12px" }}>
              {conv.itemContext.title}
            </p>
            <p className="text-[#090] font-semibold" style={{ fontSize: "13px" }}>
              ${conv.itemContext.price.toLocaleString()}
            </p>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1.5">
        {conv.messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-zinc-400 dark:text-zinc-500 text-center" style={{ fontSize: "13px" }}>
              Say hello!
            </p>
          </div>
        )}
        {conv.messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.senderId === "me" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-lg px-3 py-1.5 ${
                msg.senderId === "me"
                  ? "bg-zinc-700 dark:bg-white text-white dark:text-zinc-900 rounded-br-sm"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-bl-sm"
              }`}
              style={{ fontSize: "13px", lineHeight: "1.5" }}
            >
              {msg.text}
              <div
                className="text-zinc-400 dark:text-zinc-500 mt-0.5"
                style={{ fontSize: "10px", textAlign: msg.senderId === "me" ? "right" : "left" }}
              >
                {formatFull(msg.timestamp)}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 px-3 pb-3 pt-1.5 border-t border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 rounded-full px-3 py-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder={`Message ${conv.userName.split(" ")[0]}…`}
            className="flex-1 bg-transparent text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 outline-none"
            style={{ fontSize: "13px" }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="text-[#090] disabled:text-zinc-300 dark:disabled:text-zinc-600 hover:opacity-70 transition-opacity flex-shrink-0"
          >
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── FloatingChat ──────────────────────────────────────────────────────────────

export interface FloatingChatProps {
  conversations:  Conversation[];
  onSendMessage:  (convId: string, text: string) => void;
  onMarkRead:     (convId: string) => void;
  totalUnread:    number;
  /** Called when the user clicks "See all messages" to navigate to the full page */
  onOpenFullPage: () => void;
  /** Hide the button while the full Messages page is already open */
  hide?: boolean;
  /** When set, the chat pops open directly into this conversation (DM trigger) */
  openDMConvId?: string | null;
  /** Called after the DM conv has been opened so the parent can clear the trigger */
  onDMOpened?: () => void;
}

export function FloatingChat({
  conversations,
  onSendMessage,
  onMarkRead,
  totalUnread,
  onOpenFullPage,
  hide = false,
  openDMConvId,
  onDMOpened,
}: FloatingChatProps) {
  const [open,       setOpen      ] = useState(false);
  const [activeId,   setActiveId  ] = useState<string | null>(null);
  const [search,     setSearch    ] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  // Timestamp of the last programmatic open — outside clicks are ignored
  // for a short window so that closing the fullscreen lightbox (which fires
  // a document mousedown outside the panel) doesn't also close the messenger.
  const lastProgrammaticOpenRef = useRef<number>(0);

  // External DM trigger — opens the panel straight into the right conversation
  useEffect(() => {
    if (openDMConvId) {
      setOpen(true);
      setActiveId(openDMConvId);
      lastProgrammaticOpenRef.current = Date.now();
      onDMOpened?.();
    }
  }, [openDMConvId]);

  // Close on outside click — but honour the grace period
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      // Ignore clicks that happen within 900 ms of a programmatic open so that
      // dismissing the fullscreen lightbox doesn't inadvertently close the panel.
      if (Date.now() - lastProgrammaticOpenRef.current < 900) return;
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
        setActiveId(null); // Reset to list view when closing
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const filtered = conversations.filter((c) =>
    c.userName.toLowerCase().includes(search.toLowerCase())
  );
  const active = conversations.find((c) => c.id === activeId) ?? null;

  // Handler to toggle chat open/closed
  const handleToggleChat = () => {
    setOpen((o) => {
      if (!o) {
        // Opening the chat - reset to list view
        setActiveId(null);
        return true;
      } else {
        // Closing the chat - also reset to list view
        setActiveId(null);
        return false;
      }
    });
  };

  // Handler to close chat from thread X button
  const handleCloseFromThread = () => {
    setActiveId(null);
    setOpen(false);
  };

  if (hide) return null;

  return (
    <div
      ref={panelRef}
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-[999999] flex flex-col items-end gap-2"
    >
      {/* ── Panel ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            exit={{   opacity: 0, scale: 0.92, y: 12  }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="w-[320px] h-[440px] bg-white dark:bg-zinc-950 rounded-lg shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden"
            style={{ transformOrigin: "bottom right" }}
          >
            {active ? (
              /* Thread view */
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  className="h-full flex flex-col"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0  }}
                  exit={{   opacity: 0, x: -16 }}
                  transition={{ duration: 0.12 }}
                >
                  <MiniThread
                    conv={active}
                    onBack={() => setActiveId(null)}
                    onSend={(text) => onSendMessage(active.id, text)}
                    onMarkRead={() => onMarkRead(active.id)}
                    onClose={handleCloseFromThread}
                  />
                </motion.div>
              </AnimatePresence>
            ) : (
              /* Conversation list */
              <div style={{ display: "contents" }}>
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 flex-shrink-0">
                  <span className="font-semibold text-zinc-900 dark:text-white" style={{ fontSize: "16px" }}>
                    Messages
                    {totalUnread > 0 && (
                      <span
                        className="ml-2 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-[#090] text-white px-1"
                        style={{ fontSize: "10px" }}
                      >
                        {totalUnread}
                      </span>
                    )}
                  </span>
                  <button
                    onClick={() => setOpen(false)}
                    className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
                  >
                    <X size={17} />
                  </button>
                </div>

                {/* Search */}
                <div className="px-3 py-2 border-b border-zinc-100 dark:border-zinc-800 flex-shrink-0">
                  <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 rounded-full px-3 py-1.5">
                    <Search size={13} className="text-zinc-400 flex-shrink-0" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search…"
                      className="flex-1 bg-transparent text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-500 outline-none"
                      style={{ fontSize: "13px" }}
                    />
                    {search && (
                      <button onClick={() => setSearch("")} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                        <X size={11} />
                      </button>
                    )}
                  </div>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto">
                  {filtered.map((conv) => {
                    const last = conv.lastMessage;
                    return (
                      <button
                        key={conv.id}
                        onClick={() => setActiveId(conv.id)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                      >
                        <div className="relative flex-shrink-0">
                          <img src={conv.userAvatar} alt={conv.userName} className="w-10 h-10 rounded-full object-cover" />
                          {conv.isLive && (
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-950" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-1">
                            <span
                              className={`truncate ${conv.unreadCount > 0 ? "font-semibold text-zinc-900 dark:text-white" : "font-medium text-zinc-700 dark:text-zinc-300"}`}
                              style={{ fontSize: "14px" }}
                            >
                              {conv.userName}
                            </span>
                            {last && (
                              <span className="flex-shrink-0 text-zinc-400 dark:text-zinc-500" style={{ fontSize: "11px" }}>
                                {formatTime(last.timestamp)}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <p
                              className={`truncate flex-1 min-w-0 ${conv.unreadCount > 0 ? "text-zinc-900 dark:text-white" : "text-zinc-400 dark:text-zinc-500"}`}
                              style={{ fontSize: "12px" }}
                            >
                              {last
                                ? `${last.senderId === "me" ? "You: " : ""}${last.text}`
                                : "No messages yet"}
                            </p>
                            {conv.unreadCount > 0 && (
                              <span
                                className="flex-shrink-0 min-w-[16px] h-4 rounded-full bg-[#090] text-white flex items-center justify-center px-1"
                                style={{ fontSize: "10px" }}
                              >
                                {conv.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Footer — open full page */}
                <button
                  onClick={() => { setOpen(false); onOpenFullPage(); }}
                  className="flex-shrink-0 border-t border-zinc-100 dark:border-zinc-800 py-2.5 text-center text-[#090] hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                  style={{ fontSize: "13px" }}
                >
                  See all messages →
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Trigger button ── */}
      <motion.button
        onClick={handleToggleChat}
        whileHover={{ scale: 1.07 }}
        whileTap={{   scale: 0.94 }}
        className={`relative w-13 h-13 rounded-full shadow-lg flex items-center justify-center transition-colors ${
          open
            ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900"
            : "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
        }`}
        style={{ width: 52, height: 52 }}
        aria-label="Toggle chat"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
              <X size={20} />
            </motion.span>
          ) : (
            <motion.span key="chat" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.7, opacity: 0 }} transition={{ duration: 0.15 }}>
              <MessageCircle size={22} />
            </motion.span>
          )}
        </AnimatePresence>

        {/* Unread badge */}
        {!open && totalUnread > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-red-500 text-white flex items-center justify-center px-1 border-2 border-white dark:border-zinc-950"
            style={{ fontSize: "10px" }}
          >
            {totalUnread > 9 ? "9+" : totalUnread}
          </motion.span>
        )}
      </motion.button>
    </div>
  );
}