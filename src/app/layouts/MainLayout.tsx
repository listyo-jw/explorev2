/**
 * MainLayout.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Persistent shell: desktop Sidebar (lg+), global MobileSidebar (< lg),
 * FloatingChat, and <Outlet> for the active route.
 *
 * MobileSidebar is rendered for EVERY route on mobile. Routes that previously
 * embedded their own sidebar (explore / saved / recents via ListingsScrollPanel)
 * now consume MobileSidebarPanel directly — no more duplication.
 *
 * The 52 px top spacer is always present on mobile so page content starts
 * below the fixed MobileSidebarTopBar header.
 */
import { Outlet, useLocation, useNavigate } from "react-router";
import { Sidebar }        from "../components/Sidebar";
import { MobileNav }      from "../components/MobileNav";
import { MobileSidebar }  from "../components/MobileSidebar";
import { FloatingChat }   from "../components/FloatingChat";
import { useAppContext }  from "../AppContext";
import { useMobileSidebar } from "../contexts/MobileSidebarContext";
import { RouteMeta }      from "../components/RouteMeta";
import { useEffect, useRef } from "react";

// Routes that need overflow-hidden + relative on <main>
const OVERFLOW_HIDDEN_ROUTES = new Set([
  "listings", "explore", "explore-v2", "create", "messages",
  "saved", "recents", "referrals", "home", "places", "settings",
  // Create Listing prototype flow — each screen manages its own internal scroll
  "start", "required-fields", "full-details", "order",
]);

// Routes that use a coloured background (vs transparent/map)
const PLAIN_BG_ROUTES_EXCLUDE = new Set([
  "listings", "home", "explore", "explore-v2", "create", "places",
  "start", "required-fields", "full-details", "order",
]);

export function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isOpen: isMobileSidebarOpen } = useMobileSidebar();
  const mainRef = useRef<HTMLElement>(null);

  const {
    darkMode,
    setDarkMode,
    sidebarCollapsed,
    setSidebarCollapsed,
    locationValue,
    setLocationValue,
    notificationsUnread,
    conversations,
    totalUnread,
    dmConvId,
    setDmConvId,
    handleSendMessage,
    handleMarkRead,
    setSelectedItemId,
    triggerNavReset,
  } = useAppContext();

  // Derive active nav ID from URL: "/home" → "home", "/" → "home"
  const activeNav = location.pathname.replace(/^\//, "") || "home";

  // ── Focus <main> on every route change ────────────────────────────────────
  // This moves the screen-reader virtual cursor to the new page content
  // immediately after navigation, matching the behaviour of a multi-page app.
  // We use a short rAF delay so the DOM has settled before we call .focus().
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      mainRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [location.pathname]);

  const handleNavChange = (nav: string) => {
    triggerNavReset();
    navigate(`/${nav}`);
    if (nav !== "listings") setSelectedItemId(null);
  };

  const isOverflowHidden     = OVERFLOW_HIDDEN_ROUTES.has(activeNav);
  const isMessages           = activeNav === "messages";
  const hasPlainBg           = !PLAIN_BG_ROUTES_EXCLUDE.has(activeNav);
  // Create Listing screens own their full mobile header (StepHeader); suppress app chrome
  const isCreateListingRoute = ["start", "required-fields", "full-details", "order"].includes(activeNav);

  return (
    <div
      className="flex h-screen w-screen overflow-hidden bg-zinc-50 dark:bg-black"
      style={{ fontFamily: "var(--font-family-base)" }}
    >
      {/* ── SEO + document <head> sync ── */}
      <RouteMeta />

      {/*
        ── Skip-to-content link ───────────────────────────────────────────────
        Placed here (outside any focus-trap) and uses focus-visible: so it
        ONLY appears on keyboard Tab navigation, never on programmatic
        .focus() calls from the sidebar focus-trap hook.
      */}
      <a
        href="#main-content"
        style={{
          position: "absolute",
          left: "-9999px",
          top: "auto",
          width: "1px",
          height: "1px",
          overflow: "hidden",
          zIndex: 9999,
          fontFamily: "var(--font-family-base)",
          fontSize: "var(--text-body2)",
          fontWeight: "var(--font-weight-medium)",
          color: "var(--primary-foreground)",
          backgroundColor: "var(--primary)",
          padding: "10px 20px",
          borderRadius: "var(--radius)",
          textDecoration: "none",
          whiteSpace: "nowrap",
        }}
        onFocus={e  => {
          e.currentTarget.style.left   = "12px";
          e.currentTarget.style.top    = "12px";
          e.currentTarget.style.width  = "auto";
          e.currentTarget.style.height = "auto";
          e.currentTarget.style.overflow = "visible";
        }}
        onBlur={e => {
          e.currentTarget.style.left   = "-9999px";
          e.currentTarget.style.top    = "auto";
          e.currentTarget.style.width  = "1px";
          e.currentTarget.style.height = "1px";
          e.currentTarget.style.overflow = "hidden";
        }}
      >
        Skip to content
      </a>

      {/* ── Desktop sidebar (lg+) ── */}
      <div className="hidden lg:flex h-full">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(c => !c)}
          activeNav={activeNav}
          onNavChange={handleNavChange}
          darkMode={darkMode}
          onDarkModeToggle={() => setDarkMode(d => !d)}
          messagesUnread={totalUnread}
          notificationsUnread={notificationsUnread}
          locationValue={locationValue}
          onLocationChange={setLocationValue}
        />
      </div>

      {/* ── Global mobile sidebar — fixed overlay, visible on all routes < lg ── */}
      {/* Hidden on Create Listing screens: StepHeader provides the mobile nav */}
      {!isCreateListingRoute && <MobileSidebar />}

      {/* ── Right column: 52 px mobile spacer + main content ── */}
      <div
        className="flex flex-col flex-1 overflow-hidden min-w-0"
        style={{
          transform: isMobileSidebarOpen ? "translateX(270px)" : "translateX(0)",
          transition: "transform 300ms cubic-bezier(0.4,0,0.2,1)",
          willChange: "transform",
        }}
      >

        {/*
          52 px spacer — pushes page content below the fixed MobileSidebarTopBar.
          Hidden on desktop (lg+) because the topbar is also hidden there.
          ListingsScrollPanel (explore / saved / recents) removes its own Row 1
          header and relies on this spacer instead.
        */}
        {/* Spacer for MobileSidebarTopBar — omitted on Create Listing (StepHeader replaces it) */}
        {!isCreateListingRoute && (
          <div className="lg:hidden flex-shrink-0" style={{ height: "52px" }} aria-hidden="true" />
        )}

        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          className={[
            "flex-1",
            isOverflowHidden ? "overflow-hidden relative" : "overflow-y-auto",
            hasPlainBg ? "bg-zinc-50 dark:bg-black" : "",
          ].filter(Boolean).join(" ")}
        >
          <Outlet />
        </main>
      </div>

      {/* ── MobileNav shell (no-op, kept for compile compat) ── */}
      <MobileNav
        activeNav={activeNav}
        onNavChange={handleNavChange}
        messagesUnread={totalUnread}
        notificationsUnread={notificationsUnread}
        darkMode={darkMode}
        onDarkModeToggle={() => setDarkMode(d => !d)}
        isOpen={false}
        onOpenChange={() => {}}
      />

      {/* ── Floating chat (hidden on messages page) ── */}
      <FloatingChat
        conversations={conversations}
        onSendMessage={handleSendMessage}
        onMarkRead={handleMarkRead}
        totalUnread={totalUnread}
        onOpenFullPage={() => navigate("/messages")}
        hide={isMessages}
        openDMConvId={dmConvId}
        onDMOpened={() => setDmConvId(null)}
      />
    </div>
  );
}