/**
 * sidebarData.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for static data shared by Sidebar.tsx (desktop) and
 * MobileSidebar.tsx (mobile).  Any change here is reflected in both sidebars.
 *
 * BUG FIX: MobileSidebar previously used id "listings" (→ /listings MapView)
 * while Sidebar used "profile" (→ /profile ProfileView) for the same "Listings"
 * nav item. Canonical id is now "profile" everywhere.
 */
import {
  Home,
  Globe,
  MapPin,
  Clock,
  Heart,
  FileText,
  Bell,
  MessagesSquare,
  Flame,
  Gift,
  MessageSquare,
  LifeBuoy,
  Bug,
} from "lucide-react";
import type React from "react";

// ─── Nav item type ────────────────────────────────────────────────────────────
export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  badge?: string;
}

// ─── Primary navigation items ─────────────────────────────────────────────────
export const NAV_ITEMS: NavItem[] = [
  { id: "home",          icon: Home,          label: "Home"              },
  { id: "explore",       icon: Globe,         label: "Explore"           },
  { id: "places",        icon: MapPin,        label: "Places"            },
  { id: "recents",       icon: Clock,         label: "Recents"           },
  { id: "saved",         icon: Heart,         label: "Saved"             },
  { id: "profile",       icon: FileText,      label: "Listings"          },
  { id: "notifications", icon: Bell,          label: "Notifications"     },
  { id: "messages",      icon: MessagesSquare,label: "Messages"          },
  { id: "premium",       icon: Flame,         label: "Premium",          badge: "50% OFF" },
  { id: "referrals",     icon: Gift,          label: "Get a free month"  },
];

// ─── User data (Suggested / Following) ───────────────────────────────────────
export interface SidebarUser {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  subtitle: string;
  live: boolean;
}

export const SUGGESTED_USERS: SidebarUser[] = [
  { id: "david",  name: "David K.",  handle: "@david_k",  avatar: "https://images.unsplash.com/photo-1627161684850-52a7d958f8d7?w=80&h=80&fit=crop&crop=face", subtitle: "21 followers",      live: true  },
  { id: "kevin",  name: "Kevin H.",  handle: "@kevin_h",  avatar: "https://images.unsplash.com/photo-1581065178026-390bc4e78dad?w=80&h=80&fit=crop&crop=face", subtitle: "13 followers",      live: false },
  { id: "jamesw", name: "James W.", handle: "@james_w", avatar: "https://images.unsplash.com/photo-1719257751404-1dea075324bd?w=80&h=80&fit=crop&crop=face", subtitle: "2 mutual friends",  live: true  },
];

export const SUGGESTED_EXTRA: SidebarUser[] = [
  { id: "carlos", name: "Carlos M.", handle: "@carlos_m", avatar: "https://images.unsplash.com/photo-1545701065-c996066630d9?w=80&h=80&fit=crop&crop=face", subtitle: "4 mutual friends", live: true  },
  { id: "emma",   name: "Emma L.",   handle: "@emma_l",   avatar: "https://images.unsplash.com/photo-1525786210598-d527194d3e9a?w=80&h=80&fit=crop&crop=face", subtitle: "3 followers",       live: false },
  { id: "bob",    name: "Bob N.",    handle: "@bob_n",    avatar: "https://images.unsplash.com/photo-1699811251159-705098943f30?w=80&h=80&fit=crop&crop=face", subtitle: "2 mutual friends", live: true  },
];

export const FOLLOWING_USERS: SidebarUser[] = [
  { id: "taylor", name: "Taylor K.", handle: "@taylor_k", avatar: "https://images.unsplash.com/photo-1767439567636-792a76f6e4b7?w=80&h=80&fit=crop&crop=face", subtitle: "3 mutual friends", live: true  },
  { id: "chloe",  name: "Chloe W.",  handle: "@chloe_w",  avatar: "https://images.unsplash.com/photo-1752859951149-7d3fc700a7ec?w=80&h=80&fit=crop&crop=face", subtitle: "1 mutual friend",  live: false },
  { id: "alex",   name: "Alex F.",   handle: "@alex_f",   avatar: "https://images.unsplash.com/photo-1770364019741-3518f4f05513?w=80&h=80&fit=crop&crop=face", subtitle: "24 followers",      live: true  },
];

export const FOLLOWING_EXTRA: SidebarUser[] = [
  { id: "sara",  name: "Sara M.",  handle: "@sara_m",  avatar: "https://images.unsplash.com/photo-1623594675959-02360202d4d6?w=80&h=80&fit=crop&crop=face", subtitle: "6 mutual friends", live: true  },
  { id: "james", name: "James R.", handle: "@james_r", avatar: "https://images.unsplash.com/photo-1672685667592-0392f458f46f?w=80&h=80&fit=crop&crop=face", subtitle: "5 followers",       live: false },
  { id: "maya",  name: "Maya T.",  handle: "@maya_t",  avatar: "https://images.unsplash.com/photo-1737678812331-4250eb3efd1b?w=80&h=80&fit=crop&crop=face", subtitle: "3 mutual friends", live: true  },
];

// ─── Social follow-us links ───────────────────────────────────────────────────
// Icon components are resolved via SOCIAL_ICON_MAP in SidebarIcons.tsx.
export interface SocialItem {
  id: string;
  label: string;
  url: string;
}

export const SOCIAL_ITEMS: SocialItem[] = [
  { id: "discord",   label: "Discord",     url: "https://discord.com"       },
  { id: "tiktok",    label: "TikTok",      url: "https://www.tiktok.com"    },
  { id: "instagram", label: "Instagram",   url: "https://www.instagram.com" },
  { id: "twitter",   label: "X (Twitter)", url: "https://x.com"             },
];

// ─── Help submenu items ───────────────────────────────────────────────────────
export interface HelpItem {
  icon: React.ComponentType<{ size?: number; className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  label: string;
  isExternal: boolean;
}

export const HELP_ITEMS: HelpItem[] = [
  { icon: FileText,      label: "Documentation",   isExternal: true  },
  { icon: MessageSquare, label: "Community Forum",  isExternal: false },
  { icon: LifeBuoy,      label: "Provide Feedback", isExternal: false },
  { icon: Bug,           label: "Report a Bug",     isExternal: false },
];

// ─── Footer nav links ─────────────────────────────────────────────────────────
export const FOOTER_LINKS = [
  { label: "About",   href: "/about"   },
  { label: "Blog",    href: "/blog"    },
  { label: "Careers", href: "/careers" },
  { label: "Help",    href: "/help"    },
  { label: "Contact", href: "/contact" },
] as const;

export const LEGAL_LINKS = [
  { label: "Terms of Use",   href: "/legal/terms"   },
  { label: "Privacy Policy", href: "/legal/privacy" },
] as const;