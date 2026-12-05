import { useState, useRef, useEffect } from "react";
import { ArrowLeft, Search, Send, Circle, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Conversation, ChatMessage } from "./chatData";

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(d: Date): string {
  const now = Date.now();
  const diff = now - d.getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)   return "now";
  if (mins < 60)  return `${mins}m`;
  if (hours < 24) return `${hours}h`;
  if (days < 7)   return `${days}d`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function formatFull(d: Date): string {
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

// ── ConversationRow ───────────────────────────────────────────────────────────

function ConversationRow({
  conv,
  isActive,
  onClick,
}: {
  conv: Conversation;
  isActive: boolean;
  onClick: () => void;
}) {
  const last = conv.lastMessage;
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
        isActive
          ? "bg-zinc-100 dark:bg-zinc-800"
          : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
      }`}
    >
      {/* Avatar + live dot */}
      <div className="relative flex-shrink-0">
        <img
          src={conv.userAvatar}
          alt={conv.userName}
          className="w-10 h-10 rounded-full object-cover"
        />
        {conv.isLive && (
          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-950" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span
            className={`truncate ${conv.unreadCount > 0 ? "font-semibold text-zinc-900 dark:text-white" : "font-medium text-zinc-700 dark:text-zinc-300"}`}
            style={{ fontSize: "16px" }}
          >
            {conv.userName}
          </span>
          {last && (
            <span
              className="flex-shrink-0 text-zinc-400 dark:text-zinc-500"
              style={{ fontSize: "12px" }}
            >
              {formatTime(last.timestamp)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <p
            className={`truncate flex-1 min-w-0 ${
              conv.unreadCount > 0
                ? "text-zinc-900 dark:text-white"
                : "text-zinc-400 dark:text-zinc-500"
            }`}
            style={{ fontSize: "14px" }}
          >
            {last
              ? `${last.senderId === "me" ? "You: " : ""}${last.text}`
              : conv.draftMessage
              ? `Draft: ${conv.draftMessage}`
              : "No messages yet"}
          </p>
          {conv.unreadCount > 0 && (
            <span
              className="flex-shrink-0 min-w-[20px] h-5 rounded-full bg-red-500 text-white flex items-center justify-center px-1.5"
              style={{ fontSize: "11px" }}
            >
              {conv.unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

// ── ItemContextCard ────────────────────────────────────────────────────────────

function ItemContextCard({ ctx }: { ctx: NonNullable<Conversation["itemContext"]> }) {
  return (
    <div className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-lg p-3 mx-4 mb-3">
      <img
        src={ctx.imageUrl}
        alt={ctx.title}
        className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
      />
      <div className="min-w-0">
        <p className="text-zinc-900 dark:text-white font-bold truncate" style={{ fontSize: "15px" }}>
          {ctx.title}
        </p>
        <p className="text-[#090] font-semibold" style={{ fontSize: "16px" }}>
          ${ctx.price.toLocaleString()}
        </p>
      </div>
    </div>
  );
}

// ── MessageBubble ──────────────────────────────────────────────────────────────

function MessageBubble({ msg, isMe }: { msg: ChatMessage; isMe: boolean }) {
  return (
    <div className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] rounded-lg px-4 py-2.5 ${
          isMe
            ? "bg-zinc-700 dark:bg-white text-white dark:text-zinc-900 rounded-br-sm"
            : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-bl-sm"
        }`}
        style={{ fontSize: "15px", lineHeight: "1.5" }}
      >
        {msg.text}
        <div
          className={`mt-1 ${isMe ? "text-zinc-400 dark:text-zinc-500 text-right" : "text-zinc-400 dark:text-zinc-500"}`}
          style={{ fontSize: "11px" }}
        >
          {formatFull(msg.timestamp)}
        </div>
      </div>
    </div>
  );
}

// ── Thread ─────────────────────────────────────────────────────────────────────

function Thread({
  conv,
  onBack,
  onSend,
  onMarkRead,
}: {
  conv: Conversation;
  onBack?: () => void;
  onSend: (text: string) => void;
  onMarkRead: () => void;
}) {
  const [input, setInput] = useState(conv.draftMessage ?? "");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  // Mark read when thread is opened
  useEffect(() => {
    onMarkRead();
    inputRef.current?.focus();
  }, [conv.id]);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conv.messages.length]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setInput("");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 flex-shrink-0">
        {onBack && (
          <button
            onClick={onBack}
            className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors mr-1"
          >
            <ArrowLeft size={20} />
          </button>
        )}
        <div className="relative flex-shrink-0">
          <img
            src={conv.userAvatar}
            alt={conv.userName}
            className="w-9 h-9 rounded-full object-cover"
          />
          {conv.isLive && (
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-950" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-zinc-900 dark:text-white truncate" style={{ fontSize: "16px" }}>
            {conv.userName}
          </p>
          <p className="text-zinc-400 dark:text-zinc-500 truncate" style={{ fontSize: "13px" }}>
            {conv.userHandle}
            {conv.mutuals ? ` · ${conv.mutuals} mutual friends` : ""}
          </p>
        </div>
        {conv.isLive && (
          <span className="flex items-center gap-1 text-emerald-500 flex-shrink-0" style={{ fontSize: "12px", marginLeft: "1px" }}>
            <Circle size={7} className="fill-emerald-500" />
            Online
          </span>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
        {conv.itemContext && <ItemContextCard ctx={conv.itemContext} />}
        {conv.messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "14px" }}>
              No messages yet. Say hello!
            </p>
          </div>
        )}
        {conv.messages.map((msg) => (
          <MessageBubble key={msg.id} msg={msg} isMe={msg.senderId === "me"} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Floating composer */}
      <div className="flex-shrink-0 px-4 pb-4 pt-2 border-t border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 rounded-full px-4 py-2.5">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder={`Message ${conv.userName.split(" ")[0]}…`}
            className="flex-1 bg-transparent text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 outline-none"
            style={{ fontSize: "15px" }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="text-[#090] disabled:text-zinc-300 dark:disabled:text-zinc-600 hover:opacity-70 transition-opacity flex-shrink-0"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── MessagesView (full-page) ───────────────────────────────────────────────────

export interface MessagesViewProps {
  conversations: Conversation[];
  onSendMessage:  (convId: string, text: string) => void;
  onMarkRead:     (convId: string) => void;
}

export function MessagesView({ conversations, onSendMessage, onMarkRead }: MessagesViewProps) {
  const [activeId, setActiveId]   = useState<string | null>(conversations[0]?.id ?? null);
  const [search,   setSearch]     = useState("");
  const [mobileThread, setMobileThread] = useState(false);

  const filtered = conversations.filter((c) =>
    c.userName.toLowerCase().includes(search.toLowerCase())
  );
  const active = conversations.find((c) => c.id === activeId) ?? null;

  const handleSelect = (id: string) => {
    setActiveId(id);
    setMobileThread(true);
  };

  return (
    <div className="flex h-full w-full bg-white dark:bg-zinc-950">
      {/* ── Conversation list ── */}
      <div
        className={`flex flex-col border-r border-zinc-100 dark:border-zinc-800 flex-shrink-0
          ${mobileThread ? "hidden md:flex" : "flex"}
          w-full md:w-[320px] lg:w-[360px]`}
      >
        {/* Header */}
        <div className="px-4 py-4 border-b border-zinc-100 dark:border-zinc-800">
          <h1 className="font-semibold text-zinc-900 dark:text-white mb-3" style={{ fontSize: "20px" }}>
            Messages
          </h1>
          <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 rounded-full px-3 py-2">
            <Search size={15} className="text-zinc-400 flex-shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations…"
              className="flex-1 bg-transparent text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-500 outline-none"
              style={{ fontSize: "14px" }}
            />
            {search && (
              <button onClick={() => setSearch("")} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="flex items-center justify-center py-16 px-4">
              <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "14px" }}>
                No conversations found.
              </p>
            </div>
          ) : (
            filtered.map((conv) => (
              <ConversationRow
                key={conv.id}
                conv={conv}
                isActive={conv.id === activeId}
                onClick={() => handleSelect(conv.id)}
              />
            ))
          )}
        </div>
      </div>

      {/* ── Thread panel ── */}
      <div className={`flex-1 min-w-0 ${mobileThread ? "flex" : "hidden md:flex"} flex-col`}>
        {active ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              className="h-full flex flex-col"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.15 }}
            >
              <Thread
                conv={active}
                onBack={() => setMobileThread(false)}
                onSend={(text) => onSendMessage(active.id, text)}
                onMarkRead={() => onMarkRead(active.id)}
              />
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="hidden md:flex flex-1 items-center justify-center">
            <div className="text-center">
              <p className="text-zinc-400 dark:text-zinc-500 mb-1" style={{ fontSize: "18px" }}>
                Select a conversation
              </p>
              <p className="text-zinc-300 dark:text-zinc-600" style={{ fontSize: "14px" }}>
                Choose from your messages on the left
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}