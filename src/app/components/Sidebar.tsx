import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { LogOut, Settings, ChevronDown, PanelRight, PanelLeft, Pencil, Moon, HelpCircle, User, ExternalLink, ChevronRight as ChevronRightIcon } from "lucide-react";
import profileImage from "figma:asset/091d97745401e72a6c5a29d5f1300cce9c4939f7.png";
import logoImage from "figma:asset/ecc9adea65c180b0e4a86ca88b13420fa2897dc7.png";
import {
  NAV_ITEMS,
  SUGGESTED_USERS,
  SUGGESTED_EXTRA,
  FOLLOWING_USERS,
  FOLLOWING_EXTRA,
  SOCIAL_ITEMS,
  HELP_ITEMS,
} from "./shared/sidebarData";
import { SOCIAL_ICON_MAP } from "./shared/SidebarIcons";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  activeNav: string;
  onNavChange: (nav: string) => void;
  darkMode: boolean;
  onDarkModeToggle: () => void;
  messagesUnread?: number;
  notificationsUnread?: number;
  locationValue?: string;
  onLocationChange?: (value: string) => void;
}

const menuItems = NAV_ITEMS;

const suggestedUsers = SUGGESTED_USERS;

const suggestedUsersExtra = SUGGESTED_EXTRA;

const followingUsers = FOLLOWING_USERS;

const followingUsersExtra = FOLLOWING_EXTRA;

const socialItems = SOCIAL_ITEMS;

export function Sidebar({
  collapsed,
  onToggle,
  activeNav,
  onNavChange,
  darkMode,
  onDarkModeToggle,
  messagesUnread,
  notificationsUnread,
  locationValue,
  onLocationChange,
}: SidebarProps) {
  const [suggestedExpanded, setSuggestedExpanded] = useState(false);
  const [followingExpanded, setFollowingExpanded] = useState(false);
  const [showLogo, setShowLogo] = useState(!collapsed);
  const [accountOpen, setAccountOpen] = useState(false);
  const [menuView, setMenuView] = useState<'main' | 'help'>('main');
  const [popupPos, setPopupPos] = useState({ bottom: 0, left: 0 });
  const accountRef = useRef<HTMLDivElement>(null);
  const popupRef   = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(true);
  const [suggestedOpen, setSuggestedOpen] = useState(true);
  const [followingOpen, setFollowingOpen] = useState(true);
  const accountTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [createTooltipVisible, setCreateTooltipVisible] = useState(false);
  const createButtonRef = useRef<HTMLButtonElement>(null);

  // ── Profile-pic (top) popover ──────────────────────────────────────────────
  const [profilePopupOpen, setProfilePopupOpen] = useState(false);
  const [profileMenuView, setProfileMenuView] = useState<'main' | 'help'>('main');
  const [profilePopupPos, setProfilePopupPos] = useState({ top: 0, left: 0 });
  const profileAvatarRef = useRef<HTMLButtonElement>(null);
  const profilePopupRef  = useRef<HTMLDivElement>(null);
  const profileTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!profilePopupOpen) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      const inside = profileAvatarRef.current?.contains(target) || profilePopupRef.current?.contains(target);
      if (!inside) { setProfilePopupOpen(false); setProfileMenuView('main'); }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [profilePopupOpen]);

  const openProfilePopup = () => {
    if (profileAvatarRef.current) {
      const rect = profileAvatarRef.current.getBoundingClientRect();
      // Anchor: bottom-left of the button
      setProfilePopupPos({ top: rect.bottom + 8, left: rect.left });
    }
    setProfilePopupOpen(true);
    setProfileMenuView('main');
  };

  const handleProfileMouseEnter = () => {
    if (profileTimeoutRef.current) {
      clearTimeout(profileTimeoutRef.current);
      profileTimeoutRef.current = null;
    }
    setProfilePopupOpen(true);
  };

  const handleProfileMouseLeave = () => {
    profileTimeoutRef.current = setTimeout(() => {
      setProfilePopupOpen(false);
      setProfileMenuView('main');
    }, 500);
  };

  useEffect(() => {
    if (collapsed) {
      setShowLogo(false);
    } else {
      const t = setTimeout(() => setShowLogo(true), 80);
      return () => clearTimeout(t);
    }
  }, [collapsed]);

  // Close account menu on outside click
  useEffect(() => {
    if (!accountOpen) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      const insideTrigger = accountRef.current?.contains(target) ?? false;
      const insidePopup   = popupRef.current?.contains(target)   ?? false;
      if (!insideTrigger && !insidePopup) {
        setAccountOpen(false);
        setMenuView('main');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [accountOpen]);

  const handleAccountMouseEnter = () => {
    if (accountTimeoutRef.current) {
      clearTimeout(accountTimeoutRef.current);
      accountTimeoutRef.current = null;
    }
    setAccountOpen(true);
  };

  const handleAccountMouseLeave = () => {
    accountTimeoutRef.current = setTimeout(() => {
      setAccountOpen(false);
      setMenuView('main');
    }, 500);
  };

  return (
    <aside
      aria-label="Main navigation"
      className={`
        flex flex-col h-full
        transition-all duration-300 ease-in-out flex-shrink-0 relative z-[10]
        ${collapsed ? "w-[60px] min-w-[60px]" : "w-[216px] min-w-[216px]"}
      `}
      style={{ background: "var(--background)", borderRight: "1px solid var(--border)" }}
    >
      {/* ── Logo + toggle button ── */}
      <div className="flex-shrink-0">
        {collapsed ? (
          <div className="py-1.5">
            <button
              onClick={onToggle}
              title="Expand sidebar"
              className="group relative w-full flex items-center justify-center transition-colors text-zinc-600 dark:text-zinc-300"
              style={{ paddingTop: "4px", paddingBottom: "4px" }}
            >
              <div
                className="flex items-center justify-center transition-colors group-hover:bg-muted"
                style={{ width: "42px", height: "42px", borderRadius: "8px" }}
              >
                {/* "L!" text in collapsed state */}
                <span
                  className="group-hover:opacity-0 transition-opacity"
                  style={{ fontFamily: "var(--font-family-base)", fontSize: "18px", fontWeight: "var(--font-weight-bold)", color: "var(--foreground)", lineHeight: 1 }}
                >
                  L!
                </span>
                <div className="absolute flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-zinc-500 dark:text-zinc-400">
                  <PanelRight size={20} className="opacity-70" />
                </div>
              </div>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 py-2.5" style={{ paddingLeft: "4px", paddingRight: "12px" }}>
            {/* Logo — natural proportions, max height 45px */}
            <div className="flex-shrink-0 flex items-center" style={{ height: "45px", maxWidth: "175px" }}>
              <img src={logoImage} alt="Listyo" className="dark:brightness-0 dark:invert" style={{ maxHeight: "45px", width: "auto", maxWidth: "175px", objectFit: "contain", display: "block" }} />
            </div>
            <button
              onClick={onToggle}
              title="Close sidebar"
              className="flex-shrink-0 p-2 rounded-lg hover:bg-muted transition-colors text-zinc-500 dark:text-zinc-500 cursor-ew-resize ml-auto"
              style={{ position: 'relative', top: '1px' }}
            >
              <PanelLeft size={18} className="opacity-25" />
            </button>
          </div>
        )}
      </div>

      {/* ── Navigation menu + all scrollable content ── */}
      <div className={`flex-1 overflow-y-auto pt-2 pb-2`}>
        <div className={`w-full ${collapsed ? '' : 'px-2'}`}>
          {!collapsed && (
            <button
              onClick={() => setMenuOpen(o => !o)}
              aria-expanded={menuOpen}
              aria-controls="sidebar-main-nav"
              className="w-full flex items-center pl-2 pr-1 py-2 mb-0.5 group"
            >
              <span className="text-zinc-500 dark:text-zinc-500 tracking-wide" style={{ fontSize: "13px", fontFamily: "var(--font-family-base)" }}>Menu</span>
              <div className="w-[14px] h-[14px] flex items-center justify-center flex-shrink-0 ml-1">
                <ChevronDown
                  size={14}
                  className={`text-zinc-500 dark:text-zinc-500 transition-transform duration-200 ${menuOpen ? "rotate-0" : "-rotate-90"}`}
                />
              </div>
            </button>
          )}
          {(collapsed || menuOpen) && (
            <nav id="sidebar-main-nav" aria-label="Primary navigation" className="flex flex-col items-center min-w-0 w-full">
              {menuItems.map((item) => {
                const hasBadge = 'badge' in item;
                const isActive = activeNav === item.id;
                const unreadCount = item.id === "messages" ? (messagesUnread ?? 0) : item.id === "notifications" ? (notificationsUnread ?? 0) : 0;
                return collapsed ? (
                  /* ── Collapsed: Link wrapping icon pill ── */
                  <Link
                    key={item.id}
                    to={`/${item.id}`}
                    onClick={() => onNavChange(item.id)}
                    aria-label={item.label + (unreadCount > 0 ? ` (${unreadCount} unread)` : "")}
                    aria-current={isActive ? "page" : undefined}
                    className="group w-full flex justify-center transition-colors"
                    style={{ position: "relative", paddingTop: "3.5px", paddingBottom: "3.5px", textDecoration: "none", color: "inherit" }}
                  >
                    <div
                      className={`flex items-center justify-center transition-colors ${isActive ? "bg-muted" : "group-hover:bg-muted"}`}
                      style={{ width: "42px", height: "42px", borderRadius: "8px" }}
                    >
                      <div className={`relative flex-shrink-0 ${isActive ? "text-zinc-900 dark:text-white" : "text-zinc-600 dark:text-zinc-300"}`}>
                        <item.icon size={20} aria-hidden="true" />
                        {unreadCount > 0 && (
                          <span
                            className="absolute -top-1 -right-1 min-w-[16px] h-[16px] rounded-full bg-red-500 text-white flex items-center justify-center px-1"
                            style={{ fontSize: "10px" }}
                            aria-hidden="true"
                          >
                            {unreadCount > 9 ? "9+" : unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ) : (
                  /* ── Expanded: Link as full-width row ── */
                  <Link
                    key={item.id}
                    to={`/${item.id}`}
                    onClick={() => onNavChange(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`
                      flex items-center gap-3 transition-colors
                      w-full
                      ${isActive
                        ? "text-zinc-700 dark:text-zinc-300 hover:bg-muted"
                        : "text-zinc-700 dark:text-zinc-300 hover:bg-muted"
                      }
                    `}
                    style={{ borderRadius: "24px", marginTop: "2px", marginRight: "0", marginBottom: "2px", marginLeft: "0", paddingTop: "6px", paddingRight: "4px", paddingBottom: "6px", paddingLeft: "4px", height: "40px", textDecoration: "none", color: "inherit" }}
                  >
                    <div className={`relative flex-shrink-0 flex items-center justify-center ${isActive ? "text-zinc-900 dark:text-white" : "text-zinc-600 dark:text-zinc-300"}`} style={{ marginLeft: '8px', width: '24px' }}>
                      <item.icon size={20} aria-hidden="true" />
                      {unreadCount > 0 && (
                        <span
                          className="absolute -top-1 -right-1 min-w-[16px] h-[16px] rounded-full bg-red-500 text-white flex items-center justify-center px-1"
                          style={{ fontSize: "10px" }}
                          aria-hidden="true"
                        >
                          {unreadCount > 9 ? "9+" : unreadCount}
                        </span>
                      )}
                    </div>
                    <span className="whitespace-nowrap flex-1 text-left min-w-0 truncate" style={{ marginLeft: '-3px', paddingRight: '4px', borderRadius: '0', fontFamily: 'var(--font-family-base)' }}>
                      {item.label}
                      {unreadCount > 0 && <span className="sr-only"> ({unreadCount} unread)</span>}
                    </span>
                    {hasBadge && (item as any).badge && (
                      <span
                        className="flex-shrink-0 text-white bg-zinc-600 dark:bg-zinc-600"
                        style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          letterSpacing: '0.04em',
                          padding: '3px 7px',
                          borderRadius: '4px',
                          marginRight: '10px',
                          lineHeight: 1.2,
                          fontFamily: 'var(--font-family-base)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {(item as any).badge === 'OFF' ? 'Off' : (item as any).badge}
                      </span>
                    )}
                  </Link>
                );
              })}

              {/* Create Listing — Link for SEO, ref kept for tooltip positioning */}
              <Link
                ref={createButtonRef}
                to="/create"
                onClick={() => onNavChange("create")}
                onMouseEnter={() => collapsed && setCreateTooltipVisible(true)}
                onMouseLeave={() => setCreateTooltipVisible(false)}
                aria-label={collapsed ? "Create Listing" : undefined}
                className={`
                  flex items-center justify-center transition-colors h-10
                  ${collapsed
                    ? "text-white mt-2 mb-2"
                    : "gap-[7px] text-white mt-2 mb-2"
                  }
                `}
                style={{
                  backgroundColor: "var(--foreground)",
                  fontSize: "clamp(16px, 0.85vw, 15px)",
                  borderRadius: "24px",
                  textDecoration: "none",
                  color: "inherit",
                  ...(collapsed
                    ? { width: '44px' }
                    : { width: 'calc(100% - 8px)', marginLeft: '4px', marginRight: '4px' }
                  ),
                }}
              >
                <div className="relative flex-shrink-0">
                  <Pencil size={20} aria-hidden="true" style={{ color: "#ffffff" }} />
                </div>
                {!collapsed && (
                  <span className="whitespace-nowrap text-[#ffffffde]">Create Listing</span>
                )}
              </Link>
            </nav>
          )}

          {/* ── Suggested section ─ */}
          {!collapsed && (
            <div className="mt-2">
              <button
                onClick={() => setSuggestedOpen(o => !o)}
                aria-expanded={suggestedOpen}
                aria-controls="sidebar-suggested"
                className="w-full flex items-center pl-[8px] pr-1 py-2 mb-2 group"
              >
                <span className="text-zinc-500 dark:text-zinc-500 tracking-wide" style={{ fontSize: "13px", fontFamily: "var(--font-family-base)" }}>Suggested</span>
                <div className="w-[14px] h-[14px] flex items-center justify-center flex-shrink-0 ml-1">
                  <ChevronDown
                    size={14}
                    className={`text-zinc-500 dark:text-zinc-500 transition-transform duration-200 ${suggestedOpen ? "rotate-0" : "-rotate-90"}`}
                    aria-hidden="true"
                  />
                </div>
              </button>
              {suggestedOpen && (
                <div id="sidebar-suggested">
                  <div className="space-y-1">
                    {suggestedUsers.map((user) => (
                      <button
                        key={user.id}
                        className="w-full flex items-center gap-2.5 pl-2 pr-1 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer text-left"
                        style={{ borderRadius: "24px" }}
                      >
                        <div className="relative flex-shrink-0">
                          <img src={user.avatar} alt={user.name} className="rounded-full object-cover" style={{ width: 34, height: 34, marginLeft: 2 }} />
                          {user.live && (
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-950" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-zinc-900 dark:text-white truncate leading-tight" style={{ fontSize: "15px" }}>{user.name}</p>
                          <p className="text-zinc-500 dark:text-zinc-500 leading-tight" style={{ fontSize: "13px" }}>
                            {user.subtitle}
                          </p>
                        </div>
                      </button>
                    ))}
                    {suggestedExpanded && suggestedUsersExtra.map((user) => (
                      <button
                        key={user.id}
                        className="w-full flex items-center gap-2.5 pl-2 pr-1 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer text-left"
                        style={{ borderRadius: "24px" }}
                      >
                        <div className="relative flex-shrink-0">
                          <img src={user.avatar} alt={user.name} className="rounded-full object-cover" style={{ width: 34, height: 34, marginLeft: 2 }} />
                          {user.live && (
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-950" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-zinc-900 dark:text-white truncate leading-tight" style={{ fontSize: "15px" }}>{user.name}</p>
                          <p className="text-zinc-500 dark:text-zinc-500 leading-tight" style={{ fontSize: "13px" }}>{user.subtitle}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                  {!suggestedExpanded ? (
                    <button
                      onClick={() => setSuggestedExpanded(true)}
                      aria-expanded={false}
                      className="flex items-center gap-1 px-2 mt-2 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                      style={{ fontSize: "11px" }}
                    >
                      <div className="w-3 h-3 flex items-center justify-center flex-shrink-0"><ChevronDown size={12} aria-hidden="true" /></div>
                      See All
                    </button>
                  ) : (
                    <button
                      onClick={() => setSuggestedExpanded(false)}
                      aria-expanded={true}
                      className="flex items-center px-2 mt-2 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                      style={{ fontSize: "11px" }}
                    >
                      See Less
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── Following section ── */}
          {!collapsed && (
            <div className="mt-2">
              <button
                onClick={() => setFollowingOpen(o => !o)}
                aria-expanded={followingOpen}
                aria-controls="sidebar-following"
                className="w-full flex items-center pl-[8px] pr-1 py-2 mb-2 group"
              >
                <span className="text-zinc-500 dark:text-zinc-500 tracking-wide" style={{ fontSize: "13px", fontFamily: "var(--font-family-base)" }}>Following</span>
                <div className="w-[14px] h-[14px] flex items-center justify-center flex-shrink-0 ml-1">
                  <ChevronDown
                    size={14}
                    className={`text-zinc-500 dark:text-zinc-500 transition-transform duration-200 ${followingOpen ? "rotate-0" : "-rotate-90"}`}
                    aria-hidden="true"
                  />
                </div>
              </button>
              {followingOpen && (
                <div id="sidebar-following">
                  <div className="space-y-1">
                    {followingUsers.map((user) => (
                      <button
                        key={user.id}
                        className="w-full flex items-center gap-2.5 pl-2 pr-1 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer text-left"
                        style={{ borderRadius: "24px" }}
                      >
                        <div className="relative flex-shrink-0">
                          <img src={user.avatar} alt={user.name} className="rounded-full object-cover" style={{ width: 34, height: 34, marginLeft: 2 }} />
                          <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-zinc-950 ${user.live ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-600"}`} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-zinc-900 dark:text-white truncate leading-tight" style={{ fontSize: "15px" }}>{user.name}</p>
                          <p className="text-zinc-500 dark:text-zinc-500 leading-tight" style={{ fontSize: "13px" }}>
                            {user.subtitle}
                          </p>
                        </div>
                      </button>
                    ))}
                    {followingExpanded && followingUsersExtra.map((user) => (
                      <button
                        key={user.id}
                        className="w-full flex items-center gap-2.5 pl-2 pr-1 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer text-left"
                        style={{ borderRadius: "24px" }}
                      >
                        <div className="relative flex-shrink-0">
                          <img src={user.avatar} alt={user.name} className="rounded-full object-cover" style={{ width: 34, height: 34, marginLeft: 2 }} />
                          <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-zinc-950 ${user.live ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-600"}`} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-zinc-900 dark:text-white truncate leading-tight" style={{ fontSize: "15px" }}>{user.name}</p>
                          <p className="text-zinc-500 dark:text-zinc-500 leading-tight" style={{ fontSize: "13px" }}>{user.subtitle}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                  {!followingExpanded ? (
                    <button
                      onClick={() => setFollowingExpanded(true)}
                      aria-expanded={false}
                      className="flex items-center gap-1 px-2 mt-2 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                      style={{ fontSize: "11px" }}
                    >
                      <div className="w-3 h-3 flex items-center justify-center flex-shrink-0"><ChevronDown size={12} aria-hidden="true" /></div>
                      See All
                    </button>
                  ) : (
                    <button
                      onClick={() => setFollowingExpanded(false)}
                      aria-expanded={true}
                      className="flex items-center px-2 mt-2 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                      style={{ fontSize: "11px" }}
                    >
                      See Less
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── Follow Us (social) section ── */}
          {!collapsed && (
            <div className="mt-2">
              <div className="w-full flex items-center pl-[8px] pr-1 py-2 mb-2">
                <span className="text-zinc-500 dark:text-zinc-500 tracking-wide" style={{ fontSize: "13px", fontFamily: "var(--font-family-base)" }}>Follow Us</span>
              </div>
              <div className="space-y-0">
                {socialItems.map((item) => {
                  const SocialIcon = SOCIAL_ICON_MAP[item.id];
                  return (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow us on ${item.label} (opens in new tab)`}
                    className="w-full flex items-center gap-2.5 pl-2 pr-1 py-3 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors text-left"
                    style={{ textDecoration: "none", display: "flex", borderRadius: "24px" }}
                  >
                    <div className="relative flex-shrink-0" style={{ marginLeft: 2 }} aria-hidden="true">
                      {SocialIcon && <SocialIcon size={20} />}
                    </div>
                    <p
                      className="text-zinc-900 dark:text-white truncate leading-tight flex-1 min-w-0"
                      style={{ fontSize: "15px", fontFamily: "var(--font-family-base)" }}
                    >
                      {item.label}
                    </p>
                    <ExternalLink size={13} className="flex-shrink-0 text-zinc-500 dark:text-zinc-500 mr-2" style={{ position: 'relative', right: '2px' }} aria-hidden="true" />
                  </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Sticky bottom user account ── */}
      <div ref={accountRef} className="relative flex-shrink-0">

        {/* ── Account popup + Help flyout — rendered as a portal so it escapes sidebar overflow ── */}
        {accountOpen && createPortal(
          <div
            ref={popupRef}
            role="menu"
            aria-label="Account options"
            onMouseEnter={handleAccountMouseEnter}
            onMouseLeave={handleAccountMouseLeave}
            className="fixed z-[9999] flex flex-row items-start gap-2"
            style={{ bottom: popupPos.bottom, left: popupPos.left }}
          >
            {/* Main popup */}
            <div className="w-[272px] bg-white dark:bg-zinc-950 shadow-xl border border-zinc-200 dark:border-zinc-700/60 overflow-hidden" style={{ borderRadius: "8px" }}>
              <div className="py-1">
                {/* Edit Profile */}
                <button
                  role="menuitem"
                  onClick={() => { onNavChange('profile'); setAccountOpen(false); setMenuView('main'); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <User size={16} className="flex-shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                  <span style={{ fontSize: '14px', fontFamily: 'var(--font-family-base)' }}>Edit Profile</span>
                </button>
                {/* Settings */}
                <button
                  role="menuitem"
                  onClick={() => { onNavChange('settings'); setAccountOpen(false); setMenuView('main'); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <Settings size={16} className="flex-shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                  <span style={{ fontSize: '14px', fontFamily: 'var(--font-family-base)' }}>Settings</span>
                </button>
                {/* Theme toggle */}
                <button
                  role="menuitem"
                  aria-pressed={darkMode}
                  onClick={onDarkModeToggle}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <Moon size={16} className="flex-shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                  <span className="flex-1 text-left" style={{ fontSize: '14px', fontFamily: 'var(--font-family-base)' }}>
                    {darkMode ? 'Switch to light' : 'Switch to dark'}
                  </span>
                  <div className={`relative w-9 h-5 rounded-full transition-colors duration-200 flex-shrink-0 ${darkMode ? "bg-zinc-700" : "bg-zinc-300"}`} aria-hidden="true">
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${darkMode ? "translate-x-4" : "translate-x-0"}`} />
                  </div>
                </button>
                {/* Help — triggers flyout panel to the right */}
                <button
                  role="menuitem"
                  aria-expanded={menuView === 'help'}
                  aria-haspopup="true"
                  onClick={() => {
                    if (accountTimeoutRef.current) {
                      clearTimeout(accountTimeoutRef.current);
                      accountTimeoutRef.current = null;
                    }
                    setMenuView(v => v === 'help' ? 'main' : 'help');
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 transition-colors ${
                    menuView === 'help'
                      ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                      : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <HelpCircle size={16} className="flex-shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                  <span className="flex-1 text-left" style={{ fontSize: '14px', fontFamily: 'var(--font-family-base)' }}>Help</span>
                  <ChevronRightIcon size={14} className={`transition-colors ${menuView === 'help' ? 'text-zinc-600 dark:text-zinc-300' : 'text-zinc-400 dark:text-zinc-500'}`} aria-hidden="true" />
                </button>
              </div>
              {/* Sign out — below the divider */}
              <div className="py-1 border-t border-zinc-200 dark:border-zinc-800">
                <button role="menuitem" className="w-full flex items-center gap-3 px-4 py-2.5 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                  <LogOut size={16} className="flex-shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                  <span style={{ fontSize: '14px', fontFamily: 'var(--font-family-base)' }}>Sign out</span>
                </button>
              </div>
            </div>

            {/* Help flyout — rendered to the right of the main popup, top-aligned */}
            {menuView === 'help' && (
              <div role="menu" aria-label="Help options" className="w-[210px] bg-white dark:bg-zinc-950 shadow-xl border border-zinc-200 dark:border-zinc-700/60 overflow-hidden" style={{ borderRadius: "8px" }}>
                <div className="flex items-center gap-2 px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800">
                  <HelpCircle size={15} className="text-zinc-500 dark:text-zinc-400 flex-shrink-0" />
                  <span className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: '13px', fontWeight: 500, letterSpacing: '0.02em', fontFamily: 'var(--font-family-base)' }}>HELP</span>
                </div>
                <div className="py-1">
                  {HELP_ITEMS.map(helpItem => (
                    <button
                      key={helpItem.label}
                      role="menuitem"
                      onClick={() => {
                        if (helpItem.isExternal) {
                          window.open(
                            `${window.location.origin}${window.location.pathname}?docs=1`,
                            '_blank',
                            'noopener,noreferrer'
                          );
                        }
                        setAccountOpen(false);
                        setMenuView('main');
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                      <helpItem.icon size={16} className="flex-shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                      <span className="flex-1 text-left" style={{ fontSize: '14px', fontFamily: 'var(--font-family-base)' }}>{helpItem.label}</span>
                      {helpItem.isExternal && <ExternalLink size={12} className="text-zinc-400 dark:text-zinc-400 flex-shrink-0" aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>,
          document.body
        )}

        {/* ── Trigger button ── */}
        {/* --sidebar-border = rgba(0,0,0,1); maps to LDS palette/primary/dark (account strip) */}
        <div style={{ backgroundColor: "var(--sidebar-border)", borderTop: "1px solid var(--sidebar-border)" }}>
          <button
            onClick={() => {
              if (!accountOpen && accountRef.current) {
                const rect = accountRef.current.getBoundingClientRect();
                setPopupPos({ bottom: window.innerHeight - rect.top + 8, left: rect.left });
              }
              setAccountOpen(o => !o);
              setMenuView('main');
            }}
            aria-label={collapsed ? "Open account menu" : "Jason W. — open account menu"}
            aria-expanded={accountOpen}
            aria-haspopup="menu"
            className={`w-full flex items-center gap-3 transition-colors hover:opacity-90 text-white ${
              collapsed ? 'justify-center p-3' : 'px-3 py-3'
            }`}
            style={{ backgroundColor: "var(--sidebar-border)" }}
          >
            <img 
              src={profileImage} 
              alt="Jason W." 
              className="w-10 h-10 rounded-full object-cover flex-shrink-0"
              style={{ marginLeft: '2px' }}
            />
            {!collapsed && (
              <div className="flex-1 min-w-0 text-left" style={{ marginLeft: '-1px' }}>
                <p className="text-white truncate leading-tight" style={{ fontSize: '14px', fontWeight: 700 }}>
                  Jason W.
                </p>
                <p className="text-zinc-400 dark:text-zinc-400 leading-tight" style={{ fontSize: '13px' }}>
                  Joined Oct 2025
                </p>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Custom tooltip for Create Listing button */}
      {createTooltipVisible && collapsed && createButtonRef.current && createPortal(
        (() => {
          const rect = createButtonRef.current!.getBoundingClientRect();
          const tooltipWidth = 120;
          const tooltipHeight = 36;
          const gap = 12;
          
          // Position to the right of the button
          let left = rect.right + gap;
          let top = rect.top + (rect.height / 2) - (tooltipHeight / 2);
          
          // Prevent going off right edge of viewport
          if (left + tooltipWidth > window.innerWidth - 8) {
            left = window.innerWidth - tooltipWidth - 8;
          }
          
          // Prevent going off top edge
          if (top < 8) {
            top = 8;
          }
          
          // Prevent going off bottom edge
          if (top + tooltipHeight > window.innerHeight - 8) {
            top = window.innerHeight - tooltipHeight - 8;
          }
          
          return (
            <div
              className="fixed z-[100] bg-zinc-900 dark:bg-zinc-700 text-white px-3 py-2 shadow-xl pointer-events-none"
              style={{
                left: `${left}px`,
                top: `${top}px`,
                borderRadius: 'var(--radius)',
                fontSize: 'var(--text-body2)',
                fontFamily: 'var(--font-family-base)',
                whiteSpace: 'nowrap',
              }}
            >
              Create Listing
            </div>
          );
        })(),
        document.body
      )}

      {/* ── Profile-pic (top) popover ───────────────────────────────────────────── */}
      {profilePopupOpen && createPortal(
        <div
          ref={profilePopupRef}
          onMouseEnter={handleProfileMouseEnter}
          onMouseLeave={handleProfileMouseLeave}
          className="fixed z-[9999] flex flex-row items-start gap-2"
          style={{ top: profilePopupPos.top, left: profilePopupPos.left }}
        >
          {/* Main popup */}
          <div className="w-[232px] bg-white dark:bg-zinc-950 shadow-xl border border-zinc-200 dark:border-zinc-700/60 overflow-hidden" style={{ borderRadius: "8px" }}>
            <div className="py-1">
              {/* Edit Profile */}
              <button
                onClick={() => { onNavChange('profile'); setProfilePopupOpen(false); setProfileMenuView('main'); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <User size={16} className="flex-shrink-0 text-zinc-500 dark:text-zinc-400" />
                <span style={{ fontSize: '14px', fontFamily: 'var(--font-family-base)' }}>Edit Profile</span>
              </button>
              {/* Settings */}
              <button
                onClick={() => { onNavChange('settings'); setProfilePopupOpen(false); setProfileMenuView('main'); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <Settings size={16} className="flex-shrink-0 text-zinc-500 dark:text-zinc-400" />
                <span style={{ fontSize: '14px', fontFamily: 'var(--font-family-base)' }}>Settings</span>
              </button>
              {/* Theme toggle */}
              <button
                onClick={onDarkModeToggle}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <Moon size={16} className="flex-shrink-0 text-zinc-500 dark:text-zinc-400" />
                <span className="flex-1 text-left" style={{ fontSize: '14px', fontFamily: 'var(--font-family-base)' }}>
                  {darkMode ? 'Switch to light' : 'Switch to dark'}
                </span>
                <div className={`relative w-9 h-5 rounded-full transition-colors duration-200 flex-shrink-0 ${darkMode ? "bg-zinc-700" : "bg-zinc-300"}`}>
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${darkMode ? "translate-x-4" : "translate-x-0"}`} />
                </div>
              </button>
              {/* Help — triggers flyout panel to the right */}
              <button
                onClick={() => {
                  if (profileTimeoutRef.current) {
                    clearTimeout(profileTimeoutRef.current);
                    profileTimeoutRef.current = null;
                  }
                  setProfileMenuView(v => v === 'help' ? 'main' : 'help');
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 transition-colors ${
                  profileMenuView === 'help'
                    ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                    : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <HelpCircle size={16} className="flex-shrink-0 text-zinc-500 dark:text-zinc-400" />
                <span className="flex-1 text-left" style={{ fontSize: '14px', fontFamily: 'var(--font-family-base)' }}>Help</span>
                <ChevronRightIcon size={14} className={`transition-colors ${profileMenuView === 'help' ? 'text-zinc-600 dark:text-zinc-300' : 'text-zinc-400 dark:text-zinc-500'}`} />
              </button>
            </div>
            {/* Sign out — below the divider */}
            <div className="py-1 border-t border-zinc-200 dark:border-zinc-800">
              <button className="w-full flex items-center gap-3 px-4 py-2.5 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                <LogOut size={16} className="flex-shrink-0 text-zinc-500 dark:text-zinc-400" />
                <span style={{ fontSize: '14px', fontFamily: 'var(--font-family-base)' }}>Sign out</span>
              </button>
            </div>
          </div>

          {/* Help flyout — rendered to the right of the main popup, top-aligned */}
          {profileMenuView === 'help' && (
            <div className="w-[210px] bg-white dark:bg-zinc-950 shadow-xl border border-zinc-200 dark:border-zinc-700/60 overflow-hidden" style={{ borderRadius: "8px" }}>
              <div className="flex items-center gap-2 px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800">
                <HelpCircle size={15} className="text-zinc-500 dark:text-zinc-400 flex-shrink-0" />
                <span className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: '13px', fontWeight: 500, letterSpacing: '0.02em', fontFamily: 'var(--font-family-base)' }}>HELP</span>
              </div>
              <div className="py-1">
                {HELP_ITEMS.map(helpItem => (
                  <button
                    key={helpItem.label}
                    onClick={() => {
                      if (helpItem.isExternal) {
                        window.open(
                          `${window.location.origin}${window.location.pathname}?docs=1`,
                          '_blank',
                          'noopener,noreferrer'
                        );
                      }
                      setProfilePopupOpen(false);
                      setProfileMenuView('main');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <helpItem.icon size={16} className="flex-shrink-0 text-zinc-500 dark:text-zinc-400" />
                    <span className="flex-1 text-left" style={{ fontSize: '14px', fontFamily: 'var(--font-family-base)' }}>{helpItem.label}</span>
                    {helpItem.isExternal && <ExternalLink size={12} className="text-zinc-400 dark:text-zinc-400 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>,
        document.body
      )}
    </aside>
  );
}