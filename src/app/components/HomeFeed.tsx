import { useState } from "react";
import {
  Heart,
  MessageCircle,
  Repeat2,
  Bookmark,
  Share2,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Plus,
  Video,
  ImageIcon,
  Smile,
  MapPin,
} from "lucide-react";
import type { ListingItem } from "./listingsData";

// ─── Repost type ──────────────────────────────────────────────────────────────
export interface RepostedItem {
  id: string;
  listing: ListingItem;
  repostedAt: Date;
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface Story {
  id: number;
  name: string;
  avatar: string;
  hasNew: boolean;
  isYou?: boolean;
}

interface FeedPost {
  id: number;
  displayName: string;
  handle: string;
  avatar: string | null;
  verified: boolean;
  timeAgo: string;
  location: string;
  text: string;
  type: "text" | "image" | "carousel";
  images?: string[];
  replies: number;
  reposts: number;
  likes: number;
  bookmarks: number;
}

// ─── Stories data ─────────────────────────────────────────────────────────────
const stories: Story[] = [
  {
    id: 0,
    name: "You",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&crop=face",
    hasNew: false,
    isYou: true,
  },
  {
    id: 1,
    name: "sara_m",
    avatar: "https://images.unsplash.com/photo-1623594675959-02360202d4d6?w=80&h=80&fit=crop&crop=face",
    hasNew: true,
  },
  {
    id: 2,
    name: "james_r",
    avatar: "https://images.unsplash.com/photo-1672685667592-0392f458f46f?w=80&h=80&fit=crop&crop=face",
    hasNew: true,
  },
  {
    id: 3,
    name: "maya_t",
    avatar: "https://images.unsplash.com/photo-1737678812331-4250eb3efd1b?w=80&h=80&fit=crop&crop=face",
    hasNew: true,
  },
  {
    id: 4,
    name: "dev_p",
    avatar: "https://images.unsplash.com/photo-1686543971025-15aa01b5f7c7?w=80&h=80&fit=crop&crop=face",
    hasNew: false,
  },
  {
    id: 5,
    name: "taylor_k",
    avatar: "https://images.unsplash.com/photo-1767439567636-792a76f6e4b7?w=80&h=80&fit=crop&crop=face",
    hasNew: true,
  },
  {
    id: 6,
    name: "alex_f",
    avatar: "https://images.unsplash.com/photo-1770364019741-3518f4f05513?w=80&h=80&fit=crop&crop=face",
    hasNew: false,
  },
  {
    id: 7,
    name: "chloe_w",
    avatar: "https://images.unsplash.com/photo-1752859951149-7d3fc700a7ec?w=80&h=80&fit=crop&crop=face",
    hasNew: true,
  },
];

// ─── Feed data ────────────────────────────────────────────────────────────────
const feedPosts: FeedPost[] = [
  {
    id: 1,
    displayName: "Jason Wade",
    handle: "@jasonwade",
    avatar: "https://images.unsplash.com/photo-1554765345-6ad6a5417cde?w=80&h=80&fit=crop&crop=face",
    verified: false,
    timeAgo: "2m",
    location: "Downtown Austin",
    text: "Just listed my iPhone 17 Pro on Listyo and already have 3 DMs 🤯\n\nThis app is seriously addictive. Listed something, sold it, now I'm scrolling for what to buy next. The cycle continues 😅",
    type: "text",
    replies: 4,
    reposts: 11,
    likes: 89,
    bookmarks: 6,
  },
  {
    id: 2,
    displayName: "Listyo",
    handle: "@listyo_app",
    avatar: "https://images.unsplash.com/photo-1583676271414-526884f52529?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnZXJtYW4lMjBzaGVwaGVyZCUyMGRvZyUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MTk4MDgyOHww&ixlib=rb-4.1.0&q=80&w=1080",
    verified: true,
    timeAgo: "18m",
    location: "Austin, TX",
    text: "🚀 We just crossed 10,000 active listings in the Austin area!\n\nThank you to every seller and buyer who makes this community what it is. Big features dropping next week 👀",
    type: "text",
    replies: 34,
    reposts: 98,
    likes: 641,
    bookmarks: 203,
  },
  {
    id: 3,
    displayName: "James Rivera",
    handle: "@james_r",
    avatar: "https://images.unsplash.com/photo-1672685667592-0392f458f46f?w=80&h=80&fit=crop&crop=face",
    verified: false,
    timeAgo: "45m",
    location: "South Congress",
    text: "PS5 Slim sold in under 20 minutes on Listyo. Listed it at 8pm, buyer messaged at 8:17.\n\nThis app is genuinely dangerous for my wallet because now I keep browsing what to buy next 😭🎮",
    type: "text",
    replies: 12,
    reposts: 27,
    likes: 183,
    bookmarks: 14,
  },
  {
    id: 4,
    displayName: "Maya Torres",
    handle: "@maya_t",
    avatar: "https://images.unsplash.com/photo-1737678812331-4250eb3efd1b?w=80&h=80&fit=crop&crop=face",
    verified: false,
    timeAgo: "1h",
    location: "East Austin",
    text: "Listing my old desk setup this weekend — Keychron K2 and hiking pack are first to go. Drop a comment if you want details before it goes live 🌿",
    type: "carousel",
    images: [
      "https://images.unsplash.com/photo-1746899002242-11766cb5bd40?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1712217073560-40baac53cb12?w=800&h=600&fit=crop",
    ],
    replies: 18,
    reposts: 9,
    likes: 142,
    bookmarks: 31,
  },
  {
    id: 5,
    displayName: "Bob Nguyen",
    handle: "@bob_n",
    avatar: "https://images.unsplash.com/photo-1699811251159-705098943f30?w=80&h=80&fit=crop&crop=face",
    verified: false,
    timeAgo: "3h",
    location: "Hyde Park",
    text: "Hate to part with these but the collection keeps growing 🎵 Listing 30+ records on Listyo this week — ranging from $8 to $85 each. DMs open.",
    type: "image",
    images: [
      "https://images.unsplash.com/photo-1766353862019-03216f50cd27?w=800&h=600&fit=crop",
    ],
    replies: 7,
    reposts: 14,
    likes: 211,
    bookmarks: 48,
  },
  {
    id: 6,
    displayName: "Jason Wade",
    handle: "@jasonwade",
    avatar: "https://images.unsplash.com/photo-1554765345-6ad6a5417cde?w=80&h=80&fit=crop&crop=face",
    verified: false,
    timeAgo: "5h",
    location: "The Domain",
    text: "Pro tip: take your listing photos during golden hour ✨\n\nJust sold a vintage camera in 30 minutes because the lighting made it look chef's kiss 📸 Listyo really rewards good photography 🔥",
    type: "text",
    replies: 29,
    reposts: 61,
    likes: 388,
    bookmarks: 92,
  },
  {
    id: 7,
    displayName: "Alex Ford",
    handle: "@alex_f",
    avatar: "https://images.unsplash.com/photo-1770364019741-3518f4f05513?w=80&h=80&fit=crop&crop=face",
    verified: false,
    timeAgo: "7h",
    location: "Bouldin Creek",
    text: "This Contax T2 has been with me for 3 years and seen 5 countries. Listing it on Listyo today — hoping it finds a new adventurer 📷",
    type: "image",
    images: [
      "https://images.unsplash.com/photo-1612186424774-3d0d2d265f0a?w=800&h=600&fit=crop",
    ],
    replies: 22,
    reposts: 19,
    likes: 304,
    bookmarks: 67,
  },
  {
    id: 8,
    displayName: "Dev Patel",
    handle: "@dev_p",
    avatar: "https://images.unsplash.com/photo-1686543971025-15aa01b5f7c7?w=80&h=80&fit=crop&crop=face",
    verified: false,
    timeAgo: "9h",
    location: "Mueller",
    text: "Pre-listing fuel 🌮 gotta eat before photographing all my gear",
    type: "image",
    images: [
      "https://images.unsplash.com/photo-1727396560565-90240f570383?w=800&h=600&fit=crop",
    ],
    replies: 5,
    reposts: 3,
    likes: 76,
    bookmarks: 4,
  },
  {
    id: 9,
    displayName: "Chloe Wu",
    handle: "@chloe_w",
    avatar: "https://images.unsplash.com/photo-1752859951149-7d3fc700a7ec?w=80&h=80&fit=crop&crop=face",
    verified: false,
    timeAgo: "1d",
    location: "Zilker",
    text: "Listed my MacBook Air M2 at 9am. Sold by noon. Didn't even have time to post it anywhere else.\n\nListyo really is different 💰",
    type: "text",
    replies: 16,
    reposts: 44,
    likes: 289,
    bookmarks: 55,
  },
  {
    id: 10,
    displayName: "Alex Ford",
    handle: "@alex_f",
    avatar: "https://images.unsplash.com/photo-1770364019741-3518f4f05513?w=80&h=80&fit=crop&crop=face",
    verified: false,
    timeAgo: "2d",
    location: "Travis Heights",
    text: "Dropping a few things on Listyo today — guitar, drone, and some outdoor gear 🎸🚁 Link to listings in comments.",
    type: "carousel",
    images: [
      "https://images.unsplash.com/photo-1585345994622-956901d8e3bd?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1767133858907-41df33e02b6b?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1611005813863-6c1bc3d3908b?w=800&h=600&fit=crop",
    ],
    replies: 8,
    reposts: 6,
    likes: 94,
    bookmarks: 22,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}K`;
  return String(n);
}

// ─── Post composer ────────────────────────────────────────────────────────────
function PostComposer() {
  const [focused, setFocused] = useState(false);
  return (
    <div className="border-b border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 pb-3 pt-4">
      <div
        className={`flex items-center gap-3 bg-zinc-100 dark:bg-zinc-900 rounded-full px-4 py-2.5 transition-shadow duration-200 ${
          focused ? "ring-2 ring-zinc-300 dark:ring-zinc-700" : ""
        }`}
      >
        {/* Avatar */}
        <img
          src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&crop=face"
          alt="You"
          className="w-10 h-10 rounded-full object-cover flex-shrink-0"
        />

        {/* Input */}
        <input
          type="text"
          placeholder="What do you want to post, Jason?"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="flex-1 bg-transparent outline-none text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 min-w-0"
          style={{ fontSize: "14px" }}
        />

        {/* Action icons */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            className="w-7 h-7 rounded-full flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            title="Add video"
          >
            <Video size={13} strokeWidth={2.2} />
          </button>
          <button
            className="w-7 h-7 rounded-full flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            title="Add photo"
          >
            <ImageIcon size={13} strokeWidth={2.2} />
          </button>
          <button
            className="w-7 h-7 rounded-full flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            title="Add emoji"
          >
            <Smile size={13} strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Stories row ──────────────────────────────────────────────────────────────
function StoriesRow() {
  return (
    <div className="border-b border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950">
      <div
        className="flex gap-5 px-4 py-4 overflow-x-auto"
        style={{ scrollbarWidth: "none" }}
      >
        {stories.map((story) => (
          <button
            key={story.id}
            className="flex flex-col items-center gap-1.5 flex-shrink-0 group"
          >
            <div className="relative">
              {/* Ring */}
              <div
                className={`p-[2.5px] rounded-full ${
                  story.hasNew
                    ? "bg-gradient-to-br from-zinc-400 via-zinc-500 to-zinc-700"
                    : "bg-zinc-200 dark:bg-zinc-700"
                }`}
              >
                <img
                  src={story.avatar}
                  alt={story.name}
                  className="w-14 h-14 rounded-full object-cover border-[3px] border-white dark:border-zinc-950"
                />
              </div>
              {/* "+" for your story */}
              {story.isYou && (
                <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-zinc-600 border-2 border-white dark:border-zinc-950 flex items-center justify-center">
                  <Plus size={10} className="text-white" strokeWidth={3} />
                </div>
              )}
            </div>
            <span
              className="text-zinc-500 dark:text-zinc-400 truncate group-hover:text-zinc-800 dark:group-hover:text-zinc-200 transition-colors"
              style={{ fontSize: "11px", maxWidth: "62px", textAlign: "center" }}
            >
              {story.isYou ? "Your story" : (() => {
                const parts = story.name.trim().split(/[\s_]+/);
                const first = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
                const lastInit = parts.length > 1 ? ` ${parts[parts.length - 1][0].toUpperCase()}.` : "";
                return `${first}${lastInit}`;
              })()}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── In-post image carousel ───────────────────────────────────────────────────
function PostCarousel({ images }: { images: string[] }) {
  const [current, setCurrent] = useState(0);
  const total = images.length;

  return (
    <div
      className="relative overflow-hidden bg-zinc-100 dark:bg-zinc-800 group/pc"
      style={{ aspectRatio: "4/3" }}
    >
      {/* Slide strip */}
      <div
        className="flex h-full transition-transform duration-300 ease-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt=""
            className="w-full h-full object-cover flex-shrink-0 select-none"
            draggable={false}
          />
        ))}
      </div>

      {/* Prev */}
      {current > 0 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setCurrent((c) => Math.max(0, c - 1));
          }}
          className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white opacity-0 group-hover/pc:opacity-100 transition-opacity"
          aria-label="Previous"
        >
          <ChevronLeft size={16} />
        </button>
      )}

      {/* Next */}
      {current < total - 1 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setCurrent((c) => Math.min(total - 1, c + 1));
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white opacity-0 group-hover/pc:opacity-100 transition-opacity"
          aria-label="Next"
        >
          <ChevronRight size={16} />
        </button>
      )}

      {/* Dot indicators */}
      {total > 1 && (
        <div className="absolute bottom-3 left-0 right-0 flex items-center justify-center gap-1.5 pointer-events-auto z-20">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
              className="rounded-full transition-all duration-200 focus:outline-none flex-shrink-0"
              style={{
                width: i === current ? 20 : 6,
                height: 6,
                background: `rgba(255,255,255,${i === current ? 0.95 : 0.3})`,
              }}
              aria-label={`Go to image ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Post card ────────────────────────────────────────────────────────────────
function PostCard({
  post,
  liked,
  bookmarked,
  onLike,
  onBookmark,
  onOpenDM,
}: {
  post: FeedPost;
  liked: boolean;
  bookmarked: boolean;
  onLike: (id: number) => void;
  onBookmark: (id: number) => void;
  onOpenDM?: (username: string, displayName: string, avatar: string, isLive: boolean) => void;
}) {
  return (
    <article className="px-4 py-4 border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50/40 dark:hover:bg-zinc-900/40 transition-colors cursor-pointer">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="flex-shrink-0">
          {post.avatar === null ? (
            <div className="w-10 h-10 rounded-full bg-zinc-900 dark:bg-white flex items-center justify-center">
              <span
                className="text-white dark:text-zinc-900 font-medium"
                style={{ fontSize: "14px" }}
              >
                L
              </span>
            </div>
          ) : (
            <img
              src={post.avatar}
              alt={post.displayName}
              onClick={(e) => { e.stopPropagation(); onOpenDM?.(post.handle.replace("@", ""), post.displayName, post.avatar!, false); }}
              className="w-10 h-10 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
            />
          )}
        </div>

        {/* Content column */}
        <div className="flex-1 min-w-0">
          {/* Header: name row */}
          <div className="flex items-center gap-1.5 mb-0.5">
            <span
              onClick={(e) => { e.stopPropagation(); if (post.avatar) onOpenDM?.(post.handle.replace("@", ""), post.displayName, post.avatar, false); }}
              className={`font-bold text-zinc-900 dark:text-white ${post.avatar ? "cursor-pointer hover:underline" : ""}`}
              style={{ fontSize: "14px" }}
            >
              {post.displayName}
            </span>
            <button
              onClick={(e) => e.stopPropagation()}
              className="ml-auto text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors p-0.5 rounded"
            >
              <MoreHorizontal size={16} />
            </button>
          </div>
          {/* Handle + location row */}
          <div className="flex items-center gap-2 mb-0">
            <span
              className="text-zinc-400 dark:text-zinc-500"
              style={{ fontSize: "13px" }}
            >
              <MapPin size={11} className="inline-block mr-1" />
              {post.location}
            </span>
            <span className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "13px" }}>·</span>
            <span className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "13px" }}>{post.timeAgo}</span>
          </div>

          {/* Post text */}
          <p
            className="text-zinc-800 dark:text-zinc-200 mb-3 whitespace-pre-line"
            style={{ fontSize: "14px", lineHeight: "1.55" }}
          >
            {post.text}
          </p>

          {/* Media */}
          {post.images && post.images.length > 0 && (
            <div className="mb-3 overflow-hidden rounded-lg" onClick={(e) => e.stopPropagation()}>
              {post.type === "carousel" ? (
                <PostCarousel images={post.images} />
              ) : (
                <img
                  src={post.images[0]}
                  alt=""
                  className="w-full object-cover rounded-lg"
                  style={{ maxHeight: "400px" }}
                  draggable={false}
                />
              )}
            </div>
          )}

          {/* Action bar */}
          <div
            className="flex items-center justify-between pt-1 text-zinc-400 dark:text-zinc-500"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Reply */}
            <button className="flex items-center gap-1.5 hover:text-blue-500 transition-colors group">
              <MessageCircle
                size={16}
                className="group-hover:scale-110 transition-transform"
              />
              <span style={{ fontSize: "12px" }}>{formatCount(post.replies)}</span>
            </button>

            {/* Repost */}
            <button className="flex items-center gap-1.5 hover:text-emerald-500 transition-colors group">
              <Repeat2
                size={16}
                className="group-hover:scale-110 transition-transform"
              />
              <span style={{ fontSize: "12px" }}>{formatCount(post.reposts)}</span>
            </button>

            {/* Like */}
            <button
              className={`flex items-center gap-1.5 transition-colors group ${
                liked ? "text-rose-500" : "hover:text-rose-500 dark:text-black"
              }`}
              onClick={() => onLike(post.id)}
            >
              <Heart
                size={16}
                className={`transition-transform ${
                  liked ? "fill-rose-500" : ""
                }`}
              />
              <span style={{ fontSize: "12px" }}>
                {formatCount(post.likes + (liked ? 1 : 0))}
              </span>
            </button>

            {/* Bookmark */}
            <button
              className={`transition-colors group ${
                bookmarked ? "text-blue-500" : "hover:text-blue-500"
              }`}
              onClick={() => onBookmark(post.id)}
            >
              <Bookmark
                size={16}
                className={`group-hover:scale-110 transition-transform ${
                  bookmarked ? "fill-blue-500" : ""
                }`}
              />
            </button>

            {/* Share */}
            <button className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors group">
              <Share2
                size={16}
                className="group-hover:scale-110 transition-transform"
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

// ─── Repost card ─────────────────────────────────────────────────────────────
const REPOST_NOTES = [
  "Check this out — exactly the kind of find that makes Listyo worth it 🙌",
  "Sharing this because the price is unreal. Someone grab it before I do 😅",
  "This caught my eye. Thought some of you might want it 👀",
  "Reposting this gem. Quality listing, great seller.",
  "Y'all. Look at this deal. You're welcome. 🎯",
  "Came across this and immediately thought of my feed. Snag it!",
];

function RepostCard({
  repost,
  liked,
  bookmarked,
  onLike,
  onBookmark,
  onOpenDM,
}: {
  repost: RepostedItem;
  liked: boolean;
  bookmarked: boolean;
  onLike: (id: string) => void;
  onBookmark: (id: string) => void;
  onOpenDM?: (username: string, displayName: string, avatar: string, isLive: boolean) => void;
}) {
  const { listing } = repost;
  const note = REPOST_NOTES[parseInt(listing.id, 10) % REPOST_NOTES.length];
  const [localLiked,     setLocalLiked    ] = useState(liked);
  const [localBookmarked, setLocalBookmarked] = useState(bookmarked);
  const [localLikes,     setLocalLikes    ] = useState(listing.likes);

  return (
    <article className="px-4 py-4 border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50/40 dark:hover:bg-zinc-900/40 transition-colors">
      {/* Re-post attribution row */}
      <div className="flex items-center gap-1.5 mb-2.5 ml-[52px] text-emerald-600 dark:text-emerald-400" style={{ fontSize: "12px" }}>
        <Repeat2 size={13} />
        <span>Jason reposted</span>
      </div>

      <div className="flex gap-3">
        {/* Jason's avatar */}
        <div className="flex-shrink-0">
          <img
            src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&crop=face"
            alt="Jason"
            className="w-10 h-10 rounded-full object-cover"
          />
        </div>

        <div className="flex-1 min-w-0">
          {/* Jason's identity row */}
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="font-medium text-zinc-900 dark:text-white" style={{ fontSize: "14px" }}>Jason</span>
            <span className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "13px" }}>@jason · just now</span>
            <button className="ml-auto text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors p-0.5 rounded">
              <MoreHorizontal size={16} />
            </button>
          </div>

          {/* Jason's note */}
          <p className="text-zinc-800 dark:text-zinc-200 mb-3 whitespace-pre-line" style={{ fontSize: "14px", lineHeight: "1.55" }}>
            {note}
          </p>

          {/* Embedded listing card */}
          <div
            className="border border-zinc-300 dark:border-zinc-900 rounded-lg overflow-hidden mb-3 cursor-pointer hover:shadow-lg transition-shadow duration-150"
            onClick={() => onOpenDM?.(listing.username, listing.displayName, listing.avatarUrl, listing.status === "online", listing.title)}
          >
            {/* Listing image */}
            {listing.images[0] && (
              <div className="relative" style={{ aspectRatio: "16/7" }}>
                <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" draggable={false} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                <span
                  className="absolute bottom-2 left-3 text-white font-medium"
                  style={{ fontSize: "18px", textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}
                >
                  ${listing.price.toLocaleString()}
                </span>
              </div>
            )}

            {/* Listing meta */}
            <div className="px-3 py-2.5 bg-white dark:bg-zinc-900">
              <div className="flex items-center gap-2 mb-1">
                <img
                  src={listing.avatarUrl}
                  alt={listing.displayName}
                  className="w-5 h-5 rounded-full object-cover flex-shrink-0"
                />
                <span className="text-zinc-500 dark:text-zinc-400 truncate" style={{ fontSize: "12px" }}>
                  {listing.displayName} · {listing.displayCategory}
                </span>
              </div>
              <p className="text-zinc-900 dark:text-white truncate" style={{ fontSize: "var(--text-body1)", fontWeight: "var(--font-weight-medium)" }}>
                {listing.title}
              </p>
              <div className="flex items-center gap-1 mt-0.5 text-zinc-400" style={{ fontSize: "12px" }}>
                <MapPin size={11} />
                <span>{listing.location}</span>
                <span className="mx-1">·</span>
                <span>{listing.distance}</span>
              </div>
            </div>
          </div>

          {/* Action bar */}
          <div className="flex items-center justify-between pt-1 text-zinc-400 dark:text-zinc-500" style={{ fontSize: "12px" }}>
            <button className="flex items-center gap-1.5 hover:text-blue-500 transition-colors group">
              <MessageCircle size={16} className="group-hover:scale-110 transition-transform" />
              <span>Reply</span>
            </button>
            <button className="flex items-center gap-1.5 hover:text-emerald-500 transition-colors group">
              <Repeat2 size={16} className="group-hover:scale-110 transition-transform" />
              <span>Repost</span>
            </button>
            <button
              className={`flex items-center gap-1.5 transition-colors group ${localLiked ? "text-rose-500" : "hover:text-rose-500 dark:text-black"}`}
              onClick={() => {
                setLocalLiked(!localLiked);
                setLocalLikes(localLiked ? localLikes - 1 : localLikes + 1);
                onLike(listing.id);
              }}
            >
              <Heart size={16} className={`transition-transform ${
                localLiked ? "fill-rose-500" : ""
              }`} />
              <span>{formatCount(localLikes)}</span>
            </button>
            <button
              className={`transition-colors group ${localBookmarked ? "text-blue-500" : "hover:text-blue-500"}`}
              onClick={() => {
                setLocalBookmarked(!localBookmarked);
                onBookmark(listing.id);
              }}
            >
              <Bookmark size={16} className={`group-hover:scale-110 transition-transform ${localBookmarked ? "fill-blue-500" : ""}`} />
            </button>
            <button className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors group">
              <Share2 size={16} className="group-hover:scale-110 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

// ─── Created listing card ─────────────────────────────────────────────────────
function CreatedListingCard({
  listing,
  onOpenDM,
}: {
  listing: ListingItem;
  onOpenDM?: (username: string, displayName: string, avatar: string, isLive: boolean) => void;
}) {
  return (
    <article className="px-4 py-4 border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50/40 dark:hover:bg-zinc-900/40 transition-colors">
      {/* Attribution row */}
      <div className="flex items-center gap-1.5 mb-2.5 ml-[52px] text-blue-600 dark:text-blue-400" style={{ fontSize: "12px" }}>
        <Plus size={13} />
        <span>Jason created a listing</span>
      </div>

      <div className="flex gap-3">
        {/* Jason's avatar */}
        <div className="flex-shrink-0">
          <img
            src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&crop=face"
            alt="Jason"
            className="w-10 h-10 rounded-full object-cover"
          />
        </div>

        <div className="flex-1 min-w-0">
          {/* Jason's identity row */}
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="font-medium text-zinc-900 dark:text-white" style={{ fontSize: "14px" }}>Jason</span>
            <span className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "13px" }}>@jason · just now</span>
            <button className="ml-auto text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors p-0.5 rounded">
              <MoreHorizontal size={16} />
            </button>
          </div>

          {/* Embedded listing card */}
          <div
            className="border border-zinc-300 dark:border-zinc-900 rounded-lg overflow-hidden mb-3 cursor-pointer hover:shadow-lg transition-shadow duration-150"
            onClick={() => onOpenDM?.(listing.username, listing.displayName, listing.avatarUrl, listing.status === "online", listing.title)}
          >
            {/* Listing image */}
            {listing.images[0] && (
              <div className="relative" style={{ aspectRatio: "16/7" }}>
                <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" draggable={false} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                <span
                  className="absolute bottom-2 left-3 text-white font-medium"
                  style={{ fontSize: "18px", textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}
                >
                  ${listing.price.toLocaleString()}
                </span>
              </div>
            )}

            {/* Listing meta */}
            <div className="px-3 py-2.5 bg-white dark:bg-zinc-900">
              <div className="flex items-center gap-2 mb-1">
                <img
                  src={listing.avatarUrl}
                  alt={listing.displayName}
                  className="w-5 h-5 rounded-full object-cover flex-shrink-0"
                />
                <span className="text-zinc-500 dark:text-zinc-400 truncate" style={{ fontSize: "12px" }}>
                  {listing.displayName} · {listing.displayCategory}
                </span>
              </div>
              <p className="text-zinc-900 dark:text-white truncate" style={{ fontSize: "var(--text-body1)", fontWeight: "var(--font-weight-medium)" }}>
                {listing.title}
              </p>
              <div className="flex items-center gap-1 mt-0.5 text-zinc-400" style={{ fontSize: "12px" }}>
                <MapPin size={11} />
                <span>{listing.location}</span>
                <span className="mx-1">·</span>
                <span>{listing.distance}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

// ─── Main feed ────────────────────────────────────────────────────────────────
interface HomeFeedProps {
  onOpenDM?: (username: string, displayName: string, avatar: string, isLive: boolean, listingTitle?: string) => void;
  repostedItems?: RepostedItem[];
  createdListings?: ListingItem[];
}

export function HomeFeed({ onOpenDM, repostedItems = [], createdListings = [] }: HomeFeedProps) {
  const [likedPosts,       setLikedPosts      ] = useState<Set<number>>(new Set());
  const [bookmarkedPosts,  setBookmarkedPosts ] = useState<Set<number>>(new Set());
  const [likedReposts,     setLikedReposts    ] = useState<Set<string>>(new Set());
  const [bookmarkedReposts, setBookmarkedReposts] = useState<Set<string>>(new Set());

  // Merge feed: reposts, created listings, and regular posts
  type FeedItem =
    | { type: "repost"; data: RepostedItem }
    | { type: "created"; data: ListingItem }
    | { type: "post"; data: FeedPost };

  const mergedFeed: FeedItem[] = [
    ...repostedItems.map(r => ({ type: "repost" as const, data: r })),
    ...createdListings.map(c => ({ type: "created" as const, data: c })),
    ...feedPosts.map(p => ({ type: "post" as const, data: p })),
  ];

  return (
    <div className="h-full overflow-y-auto bg-white dark:bg-zinc-950">
      <div className="max-w-[630px] mx-auto">
        <StoriesRow />
        <PostComposer />

        {mergedFeed.map((item, idx) => {
          if (item.type === "repost") {
            return (
              <RepostCard
                key={item.data.id}
                repost={item.data}
                liked={likedReposts.has(item.data.listing.id)}
                bookmarked={bookmarkedReposts.has(item.data.listing.id)}
                onLike={(id) => {
                  setLikedReposts(prev => {
                    const next = new Set(prev);
                    if (next.has(id)) next.delete(id);
                    else next.add(id);
                    return next;
                  });
                }}
                onBookmark={(id) => {
                  setBookmarkedReposts(prev => {
                    const next = new Set(prev);
                    if (next.has(id)) next.delete(id);
                    else next.add(id);
                    return next;
                  });
                }}
                onOpenDM={onOpenDM}
              />
            );
          } else if (item.type === "created") {
            return (
              <CreatedListingCard
                key={`created-${item.data.id}`}
                listing={item.data}
                onOpenDM={onOpenDM}
              />
            );
          } else {
            return (
              <PostCard
                key={item.data.id}
                post={item.data}
                liked={likedPosts.has(item.data.id)}
                bookmarked={bookmarkedPosts.has(item.data.id)}
                onLike={(id) => {
                  setLikedPosts(prev => {
                    const next = new Set(prev);
                    if (next.has(id)) next.delete(id);
                    else next.add(id);
                    return next;
                  });
                }}
                onBookmark={(id) => {
                  setBookmarkedPosts(prev => {
                    const next = new Set(prev);
                    if (next.has(id)) next.delete(id);
                    else next.add(id);
                    return next;
                  });
                }}
                onOpenDM={onOpenDM}
              />
            );
          }
        })}
      </div>
    </div>
  );
}