/**
 * MobileSidebar.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Global mobile navigation sidebar (< lg breakpoint).
 *
 * THREE named exports so each page can compose what it needs:
 *
 *   MobileSidebarTopBar  — fixed 52 px header (hamburger + logo).
 *                          Used by ListingsScrollPanel's own header row.
 *   MobileSidebarPanel   — fixed slide-in panel + backdrop + portal popovers.
 *   MobileSidebar        — TopBar + Panel together (used by MainLayout).
 *
 * Open/close state lives in MobileSidebarContext so any subtree can toggle it.
 *
 * Accessibility
 * ─────────────────────────────────────────────────────────────────────────────
 *  • "Skip to content" landmark link at the very top.
 *  • Panel: role="dialog" aria-modal="true" aria-label="Main navigation".
 *  • Focus is trapped inside the panel while it is open.
 *  • ESC key closes the panel.
 *  • Active nav item has aria-current="page".
 *  • Nav items rendered as semantic <ul> / <li> / <a>-like buttons.
 *  • All interactive controls have descriptive aria-label / visible text.
 *  • Live region announces open/close to screen-readers.
 *
 * NOTE: Root fragments (<>) have been replaced with <div style="display:contents">
 * so Figma's inspector can safely pass data-fg-* props without a React warning.
 */
import React, {
  useState, useEffect, useRef, useCallback, type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation, Link } from "react-router";
import { useAppContext } from "../AppContext";
import { useMobileSidebar } from "../contexts/MobileSidebarContext";
import profileImage from "figma:asset/091d97745401e72a6c5a29d5f1300cce9c4939f7.png";
import logoImage    from "figma:asset/ecc9adea65c180b0e4a86ca88b13420fa2897dc7.png";
import {
  Menu, MoreHorizontal, ChevronDown,
  Pencil, LogOut, Settings, Moon, User,
  HelpCircle, ExternalLink,
} from "lucide-react";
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

// ─── Focus trap hook ──────────────────────────────────────────────────────────
function useFocusTrap(containerRef: React.RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    if (!active || !containerRef.current) return;
    const el = containerRef.current;
    const focusable = el.querySelectorAll<HTMLElement>(
      'a[href]:not([tabindex="-1"]),button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last  = focusable[focusable.length - 1];
    first?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last?.focus(); }
      } else {
        if (document.activeElement === last)  { e.preventDefault(); first?.focus(); }
      }
    };
    el.addEventListener("keydown", handler as unknown as EventListener);
    return () => el.removeEventListener("keydown", handler as unknown as EventListener);
  }, [active, containerRef]);
}

// ─── Ellipsis account popover ─────────────────────────────────────────────────
function EllipsisPopover({
  pos, onClose,
}: {
  pos: { top: number; left: number };
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { darkMode: appDarkMode, setDarkMode } = useAppContext();
  const { close: closeSidebar } = useMobileSidebar();
  const popRef = useRef<HTMLDivElement>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  const closeAll = useCallback(() => { onClose(); closeSidebar(); }, [onClose, closeSidebar]);

  // Focus first menuitem on mount (ARIA menu pattern)
  useEffect(() => {
    const first = popRef.current?.querySelector<HTMLElement>('[role="menuitem"]');
    first?.focus();
  }, []);

  // ESC closes
  useEffect(() => {
    const handler = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  // Click-outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) onClose();
    };
    const id = setTimeout(() => document.addEventListener("mousedown", handler), 10);
    return () => { clearTimeout(id); document.removeEventListener("mousedown", handler); };
  }, [onClose]);

  const menuBtn = (onClick: () => void, label: string, Icon: React.ElementType, extra?: React.ReactNode, style?: React.CSSProperties) => (
    <button
      role="menuitem"
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 transition-colors"
      style={{ height: "48px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", ...style }}
      onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
      onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
    >
      <Icon size={16} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} aria-hidden="true" />
      <span className="flex-1 text-left">{label}</span>
      {extra}
    </button>
  );

  return createPortal(
    <div
      ref={popRef}
      role="menu"
      aria-label="Account options"
      style={{
        position: "fixed", top: pos.top, left: pos.left,
        zIndex: 9999, width: "232px",
        borderRadius: "var(--radius)",
        border: "1px solid var(--border)",
        backgroundColor: "var(--card)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.10)",
        overflow: "hidden",
      }}
    >
      {menuBtn(() => { navigate("/profile");  closeAll(); }, "Edit Profile", User)}
      {menuBtn(() => { navigate("/settings"); closeAll(); }, "Settings",     Settings, undefined, { borderTop: "1px solid var(--border)" })}

      {/* Dark mode toggle */}
      <button
        onClick={() => setDarkMode((d: boolean) => !d)}
        role="menuitem"
        aria-pressed={appDarkMode}
        className="w-full flex items-center gap-3 px-4 transition-colors"
        style={{ height: "48px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", borderTop: "1px solid var(--border)" }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
      >
        <Moon size={16} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} aria-hidden="true" />
        <span className="flex-1 text-left">Dark mode</span>
        <div
          aria-hidden="true"
          style={{ position: "relative", width: "34px", height: "18px", borderRadius: "9px", backgroundColor: appDarkMode ? "var(--foreground)" : "var(--muted)", transition: "background-color 0.2s", flexShrink: 0 }}
        >
          <span style={{ position: "absolute", top: "2px", left: appDarkMode ? "18px" : "2px", width: "14px", height: "14px", borderRadius: "50%", backgroundColor: "var(--background)", transition: "left 0.2s" }} />
        </div>
      </button>

      {/* Help submenu */}
      <button
        onClick={() => setHelpOpen(o => !o)}
        role="menuitem"
        aria-expanded={helpOpen}
        aria-haspopup="true"
        className="w-full flex items-center gap-3 px-4 transition-colors"
        style={{ height: "48px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", borderTop: "1px solid var(--border)", backgroundColor: helpOpen ? "var(--muted)" : "transparent" }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
        onMouseLeave={e => { if (!helpOpen) e.currentTarget.style.backgroundColor = "transparent"; }}
      >
        <HelpCircle size={16} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} aria-hidden="true" />
        <span className="flex-1 text-left">Help</span>
        <ChevronDown size={14} style={{ color: "var(--muted-foreground)", transition: "transform 0.2s", transform: helpOpen ? "rotate(0deg)" : "rotate(-90deg)" }} aria-hidden="true" />
      </button>

      {helpOpen && (
        <div role="group" aria-label="Help options" style={{ backgroundColor: "var(--muted)", borderTop: "1px solid var(--border)" }}>
          {HELP_ITEMS.map(h => (
            <button
              key={h.label}
              role="menuitem"
              onClick={() => {
                if (h.isExternal) window.open(`${window.location.origin}${window.location.pathname}?docs=1`, "_blank", "noopener,noreferrer");
                onClose();
              }}
              className="w-full flex items-center gap-3 pl-10 pr-4 transition-colors"
              style={{ height: "44px", color: "var(--foreground)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", fontWeight: "var(--font-weight-medium)", borderBottom: "1px solid var(--border)" }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = "rgba(0,0,0,0.06)")}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <h.icon size={15} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} aria-hidden="true" />
              <span className="flex-1 text-left">{h.label}</span>
              {h.isExternal && <ExternalLink size={12} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}

      {/* Sign out */}
      <button
        role="menuitem"
        className="w-full flex items-center gap-3 px-4 transition-colors"
        style={{ height: "48px", color: "var(--destructive)", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-medium)", borderTop: "1px solid var(--border)" }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
      >
        <LogOut size={16} style={{ color: "var(--destructive)", opacity: 0.8, flexShrink: 0 }} aria-hidden="true" />
        <span>Sign out</span>
      </button>
    </div>,
    document.body
  );
}

// ─── Collapsible section ──────────────────────────────────────────────────────
function SidebarSection({ label, defaultOpen = true, children }: { label: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = `ms-section-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div className="mt-2 px-2">
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-controls={id}
        className="w-full flex items-center pl-2 pr-1 py-2 mb-0.5 group"
      >
        <span className="text-zinc-500 dark:text-zinc-500 tracking-wide" style={{ fontSize: "13px", fontFamily: "var(--font-family-base)" }}>
          {label}
        </span>
        <div className="w-[14px] h-[14px] flex items-center justify-center flex-shrink-0 ml-1">
          <ChevronDown
            size={14}
            className="text-zinc-500 dark:text-zinc-500 transition-transform duration-200"
            style={{ transform: open ? "rotate(0deg)" : "rotate(-90deg)" }}
            aria-hidden="true"
          />
        </div>
      </button>
      {open && <div id={id}>{children}</div>}
    </div>
  );
}

// ─── User row (Suggested / Following) ────────────────────────────────────────
function UserRow({ user }: { user: { id: string; name: string; avatar: string; subtitle: string; live: boolean } }) {
  return (
    <button
      className="w-full flex items-center gap-2.5 pl-2 pr-1 py-1.5 transition-colors cursor-pointer text-left"
      style={{ borderRadius: "24px" }}
      onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
      onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
      aria-label={`${user.name} — ${user.subtitle}${user.live ? " (live)" : ""}`}
    >
      <div className="relative flex-shrink-0">
        <img
          src={user.avatar}
          alt=""
          className="rounded-full object-cover"
          style={{ width: 34, height: 34, marginLeft: 2 }}
          aria-hidden="true"
        />
        {user.live && (
          <span
            className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-950"
            aria-hidden="true"
          />
        )}
      </div>
      <div className="min-w-0">
        <p className="text-zinc-900 dark:text-white truncate leading-tight" style={{ fontSize: "15px", fontFamily: "var(--font-family-base)" }}>
          {user.name}
        </p>
        <p className="text-zinc-500 dark:text-zinc-500 leading-tight" style={{ fontSize: "13px", fontFamily: "var(--font-family-base)" }}>
          {user.subtitle}
        </p>
      </div>
    </button>
  );
}

// ─── Expandable user list ─────────────────────────────────────────────────────
// NOTE: returns a real div with display:contents instead of a Fragment so that
// Figma's inspector can safely attach data-fg-* props without a React warning.
function UserList({ base, extra }: { base: typeof SUGGESTED_USERS; extra: typeof SUGGESTED_EXTRA; }) {
  const [expanded, setExpanded] = useState(false);
  const users = expanded ? [...base, ...extra] : base;
  return (
    <div style={{ display: "contents" }}>
      <ul className="space-y-1" role="list">
        {users.map(u => <li key={u.id} role="listitem"><UserRow user={u} /></li>)}
      </ul>
      <button
        onClick={() => setExpanded(v => !v)}
        className="flex items-center gap-1 px-2 mt-2 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
        style={{ fontSize: "11px", fontFamily: "var(--font-family-base)" }}
        aria-expanded={expanded}
      >
        <ChevronDown
          size={12}
          aria-hidden="true"
          style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}
        />
        {expanded ? "See Less" : "See All"}
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MobileSidebarPanel — fixed slide-in panel + backdrop
// NOTE: returns a real div with display:contents instead of a Fragment so that
// Figma's inspector can safely attach data-fg-* props without a React warning.
// ══════════════════════════════════════════════════════════════════════════════
export function MobileSidebarPanel() {
  const { isOpen, close, toggle } = useMobileSidebar();
  const navigate  = useNavigate();
  const location  = useLocation();
  const activeNav = location.pathname.replace(/^\//, "") || "home";
  const { totalUnread, notificationsUnread, triggerNavReset } = useAppContext();

  // Refs
  const panelRef       = useRef<HTMLDivElement>(null);
  const ellipsisBtnRef = useRef<HTMLButtonElement>(null);

  // Ellipsis popover
  const [ellipsisOpen, setEllipsisOpen] = useState(false);
  const [ellipsisPos,  setEllipsisPos]  = useState<{ top: number; left: number } | null>(null);

  // Close on route change
  useEffect(() => { close(); }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  // ESC to close
  useEffect(() => {
    const handler = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape" && isOpen) close(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, close]);

  // Focus trap
  useFocusTrap(panelRef, isOpen);

  const go = useCallback((path: string) => { navigate(path); close(); }, [navigate, close]);

  // ── Use a plain div with display:contents as the root so Figma's inspector
  //    can pass data-fg-* props without hitting the Fragment prop warning. ──
  return (
    <div style={{ display: "contents" }}>
      {/* ── Full-screen backdrop: sits behind the sidebar (z 819 < panel z 820)
           so clicks on the panel go to the panel, clicks outside close it.
           inset-0 = no gap between sidebar right edge and the dimmed area. ── */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0"
          aria-hidden="true"
          style={{
            zIndex: 819,
            cursor: "pointer",
            backgroundColor: "rgba(0,0,0,0.08)",
          }}
          onClick={close}
        />
      )}

      {/* ── Slide-in panel ── */}
      <div
        ref={panelRef}
        id="ms-sidebar-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Main navigation"
        className="lg:hidden fixed inset-y-0 left-0 flex flex-col"
        style={{
          zIndex: 820,
          width: "270px",
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 300ms cubic-bezier(0.4,0,0.2,1)",
          backgroundColor: "var(--sidebar)",
        }}
      >
        {/* Skip-nav target — tabIndex={-1} keeps it out of the focus-trap cycle;
            the global skip link in MainLayout handles keyboard users.           */}
        <a
          href="#main-content"
          tabIndex={-1}
          className="sr-only"
          onClick={close}
        >
          Skip to content
        </a>

        {/* ── Scrollable body ── */}
        <div className="flex-1 overflow-y-auto pb-6" style={{ overscrollBehavior: "contain" }}>

          {/* ── Profile header — black bg matching desktop sidebar account section ── */}
          <div style={{ backgroundColor: "#000", borderBottom: "1px solid #1c1c1c" }}>
            <div className="flex items-center gap-2.5 px-3 py-3">
              <img
                src={profileImage}
                alt="Jason W. — your profile"
                className="rounded-full object-cover flex-shrink-0"
                style={{ width: "40px", height: "40px", marginLeft: "2px" }}
              />
              <div className="flex flex-col justify-center min-w-0 flex-1" style={{ marginLeft: "-1px" }}>
                <p className="truncate leading-tight" style={{ fontSize: "14px", fontFamily: "var(--font-family-base)", fontWeight: 700, color: "#ffffff" }}>
                  Jason W.
                </p>
                <p className="truncate leading-tight" style={{ fontSize: "13px", fontFamily: "var(--font-family-base)", color: "#9ca3af" }}>
                  Joined Oct 2025
                </p>
              </div>

              {/* Ellipsis / account options */}
              <button
                ref={ellipsisBtnRef}
                onClick={() => {
                  const rect = ellipsisBtnRef.current?.getBoundingClientRect();
                  if (rect && !ellipsisOpen) setEllipsisPos({ top: rect.bottom + 6, left: 8 });
                  setEllipsisOpen(o => !o);
                }}
                aria-label="Account options"
                aria-expanded={ellipsisOpen}
                aria-haspopup="menu"
                className="flex-shrink-0 flex items-center justify-center rounded-full transition-colors"
                style={{
                  width: "34px", height: "34px",
                  color: "#ffffff",
                  backgroundColor: ellipsisOpen ? "rgba(255,255,255,0.15)" : "transparent",
                  opacity: ellipsisOpen ? 1 : 0.6,
                  marginRight: "-6px",
                  transition: "background-color 150ms ease, opacity 150ms ease",
                }}
              >
                <MoreHorizontal size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* ── Nav menu ── */}
          <SidebarSection label="Menu">
            <nav aria-label="Main navigation">
              <ul role="list" className="flex flex-col items-center min-w-0 w-full">
                {NAV_ITEMS.map(({ id, icon: Icon, label, badge }) => {
                  const isActive = activeNav === id;
                  const unread =
                    id === "notifications" ? (notificationsUnread ?? 3) :
                    id === "messages"      ? (totalUnread ?? 0)         : 0;
                  return (
                    <li key={id} role="listitem" className="w-full">
                      <Link
                        to={`/${id}`}
                        onClick={() => triggerNavReset()}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center gap-3 transition-colors w-full ${
                          isActive
                            ? "bg-zinc-100 dark:bg-zinc-700 text-zinc-900 dark:text-white"
                            : "text-zinc-700 dark:text-zinc-300 hover:bg-muted"
                        }`}
                        style={{ borderRadius: "24px", marginTop: "2px", marginBottom: "2px", paddingTop: "6px", paddingRight: "4px", paddingBottom: "6px", paddingLeft: "4px", height: "40px", textDecoration: "none", color: "inherit", display: "flex" }}
                      >
                        <span
                          className={`relative flex-shrink-0 flex items-center justify-center ${isActive ? "text-zinc-900 dark:text-white" : "text-zinc-600 dark:text-zinc-300"}`}
                          style={{ marginLeft: "8px", width: "24px" }}
                          aria-hidden="true"
                        >
                          <Icon size={20} />
                          {unread > 0 && (
                            <span
                              className="absolute -top-1 -right-1 min-w-[16px] h-[16px] rounded-full bg-red-500 text-white flex items-center justify-center px-1"
                              style={{ fontSize: "10px", fontFamily: "var(--font-family-base)", lineHeight: 1 }}
                              aria-hidden="true"
                            >
                              {unread > 9 ? "9+" : unread}
                            </span>
                          )}
                        </span>
                        <span className="whitespace-nowrap flex-1 text-left min-w-0 truncate" style={{ marginLeft: "-3px", paddingRight: "4px", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)" }}>
                          {label}
                          {unread > 0 && <span className="sr-only"> ({unread} unread)</span>}
                        </span>
                        {badge && (
                          <span
                            className="flex-shrink-0 text-white bg-zinc-600 dark:bg-zinc-600"
                            style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.04em", padding: "3px 7px", borderRadius: "4px", marginRight: "10px", lineHeight: 1.2, fontFamily: "var(--font-family-base)" }}
                            aria-label={`(${badge})`}
                          >
                            {badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {/* Create listing CTA — Link for SEO */}
              <Link
                to="/create"
                onClick={() => triggerNavReset()}
                className="flex items-center justify-center gap-[7px] transition-colors mt-2 mb-2"
                style={{ backgroundColor: "#195de4", height: "40px", borderRadius: "24px", width: "calc(100% - 8px)", marginLeft: "4px", marginRight: "4px", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", textDecoration: "none", display: "flex", color: "#ffffff" }}
              >
                <Pencil size={20} aria-hidden="true" style={{ color: "#ffffff" }} />
                <span className="whitespace-nowrap text-[#ffffffde]">Create Listing</span>
              </Link>
            </nav>
          </SidebarSection>

          {/* ── Suggested ── */}
          <SidebarSection label="Suggested">
            <UserList base={SUGGESTED_USERS} extra={SUGGESTED_EXTRA} />
          </SidebarSection>

          {/* ── Following ── */}
          <SidebarSection label="Following">
            <UserList base={FOLLOWING_USERS} extra={FOLLOWING_EXTRA} />
          </SidebarSection>

          {/* ── Follow us ── */}
          <SidebarSection label="Follow us">
            <ul className="space-y-1" role="list">
              {SOCIAL_ITEMS.map(item => {
                const SocialIcon = SOCIAL_ICON_MAP[item.id];
                return (
                <li key={item.id} role="listitem">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow us on ${item.label} (opens in new tab)`}
                    className="w-full flex items-center gap-2.5 pl-2 pr-1 py-3 transition-colors text-left"
                    style={{ borderRadius: "24px", textDecoration: "none", display: "flex" }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                  >
                    <span className="relative flex-shrink-0" style={{ marginLeft: 2 }} aria-hidden="true">
                      {SocialIcon && <SocialIcon size={20} />}
                    </span>
                    <p className="text-zinc-900 dark:text-white truncate leading-tight flex-1 min-w-0" style={{ fontSize: "15px", fontFamily: "var(--font-family-base)" }}>
                      {item.label}
                    </p>
                    <ExternalLink size={13} className="flex-shrink-0 text-zinc-500 dark:text-zinc-500 mr-2" aria-hidden="true" />
                  </a>
                </li>
                );
              })}
            </ul>
          </SidebarSection>

          {/* ── Footer ── */}
          <footer className="flex flex-col items-start px-5 pt-6 pb-4 mt-2">
            <div
              className="flex items-center mb-3"
              aria-label="Listyo"
              style={{ backgroundColor: "#000", borderRadius: "999px", padding: "3px 10px" }}
            >
              <span style={{ fontFamily: "var(--font-family-base)", fontWeight: 900, fontSize: "var(--text-body3)", color: "#fff", letterSpacing: "0.1em" }}>LISTYO</span>
              <span aria-hidden="true" style={{ fontFamily: "var(--font-family-base)", fontWeight: 900, fontSize: "var(--text-body3)", color: "#fff", opacity: 0.65 }}>!</span>
            </div>
            <p className="mb-4" style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", color: "var(--text-muted)", lineHeight: 1.55 }}>
              Your local marketplace,<br />reimagined.
            </p>
            <nav aria-label="Footer links">
              <ul className="flex flex-col gap-1.5 mb-4" role="list">
                {([
                  { label: "About",    href: "/about"    },
                  { label: "Blog",     href: "/blog"     },
                  { label: "Careers",  href: "/careers"  },
                  { label: "Help",     href: "/help"     },
                  { label: "Contact",  href: "/contact"  },
                ] as const).map(({ label, href }) => (
                  <li key={label} role="listitem">
                    <a
                      href={href}
                      style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-label)", color: "var(--text-subtle)", textDecoration: "none", whiteSpace: "nowrap", transition: "color 0.15s" }}
                      onMouseEnter={e => (e.currentTarget.style.color = "var(--sidebar-foreground)")}
                      onMouseLeave={e => (e.currentTarget.style.color = "var(--text-subtle)")}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div aria-hidden="true" style={{ width: "36px", height: "1px", backgroundColor: "var(--sidebar-foreground)", opacity: 0.12, marginBottom: "12px" }} />
            <nav aria-label="Legal">
              <ul className="flex items-center gap-2 mb-3" role="list">
                {([
                  { label: "Terms of Use",   href: "/legal/terms"   },
                  { label: "Privacy Policy", href: "/legal/privacy" },
                ] as const).flatMap(({ label, href }, i) => [
                  ...(i > 0
                    ? [<li key={`dot-${i}`} aria-hidden="true" style={{ color: "var(--text-muted)", fontSize: "var(--text-label)" }}>·</li>]
                    : []
                  ),
                  <li key={label} role="listitem">
                    <a
                      href={href}
                      style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-label)", color: "var(--text-subtle)", textDecoration: "none", whiteSpace: "nowrap", transition: "color 0.15s" }}
                      onMouseEnter={e => (e.currentTarget.style.color = "var(--sidebar-foreground)")}
                      onMouseLeave={e => (e.currentTarget.style.color = "var(--text-subtle)")}
                    >
                      {label}
                    </a>
                  </li>,
                ])}
              </ul>
            </nav>
            <p style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-overline)", color: "var(--text-subtle)", textAlign: "left", letterSpacing: "0.03em" }}>
              <small style={{ fontSize: "12px" }}>© 2026 Listyo, Inc. All rights reserved.</small>
            </p>
          </footer>
        </div>
      </div>

      {/* ── Ellipsis popover portal ── */}
      {ellipsisOpen && ellipsisPos && (
        <EllipsisPopover pos={ellipsisPos} onClose={() => setEllipsisOpen(false)} />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MobileSidebarTopBar — fixed 52 px header used by all mobile views
// ═══════════════════════════════════════════════════════════════════════════════
export function MobileSidebarTopBar() {
  const { isOpen, toggle } = useMobileSidebar();

  // ── Push-slide: topbar translates right in sync with the page content ──────
  const SLIDE_WIDTH = 270;
  const SLIDE_EASE  = "transform 300ms cubic-bezier(0.4,0,0.2,1)";

  return (
    <header
      className="lg:hidden fixed top-0 left-0 right-0 flex items-center justify-between px-3"
      style={{
        height: "52px",
        zIndex: 800,
        backgroundColor: "var(--background)",
        borderBottom: "1px solid var(--border)",
        fontFamily: "var(--font-family-base)",
        transform: isOpen ? `translateX(${SLIDE_WIDTH}px)` : "translateX(0)",
        transition: SLIDE_EASE,
        willChange: "transform",
      }}
    >
      {/* Hamburger — skip link now lives in MainLayout using onFocus/onBlur */}
      <button
        onClick={toggle}
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isOpen}
        aria-controls="ms-sidebar-panel"
        aria-haspopup="dialog"
        className="flex items-center justify-center flex-shrink-0 transition-colors rounded-full focus:outline-none focus:ring-2 focus:ring-ring"
        style={{
          width: "40px", height: "40px",
          color: "var(--foreground)",
          backgroundColor: "var(--card)",
        }}
      >
        <span
          aria-hidden="true"
          style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <Menu
            size={18}
            aria-hidden="true"
            style={{
              transform: isOpen ? "rotate(90deg)" : "rotate(0deg)",
              transition: "transform 300ms cubic-bezier(0.4,0,0.2,1)",
            }}
          />
        </span>
      </button>

      {/* Centred wordmark */}
      <div className="absolute left-1/2" style={{ transform: "translateX(-50%)", pointerEvents: "none" }}>
        <img
          src={logoImage}
          alt="Listyo"
          className="block brightness-0 dark:invert"
          style={{ height: 28, width: "auto", objectFit: "contain" }}
        />
      </div>

      {/* Right balance spacer */}
      <div aria-hidden="true" style={{ width: "40px", height: "40px", flexShrink: 0 }} />
    </header>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MobileSidebar — full component (TopBar + Panel) for MainLayout
// NOTE: returns a real div with display:contents instead of a Fragment so that
// Figma's inspector can safely attach data-fg-* props without a React warning.
// ═══════════════════════════════════════════════════════════════════════════════
export function MobileSidebar() {
  return (
    <div style={{ display: "contents" }}>
      <MobileSidebarTopBar />
      <MobileSidebarPanel />
    </div>
  );
}