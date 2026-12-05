/**
 * routes.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Declarative route tree for Listyo.
 *
 * Each route component is a thin wrapper that pulls shared state from
 * AppContext and passes it to the real view component — view components
 * remain fully prop-driven and unaware of the router.
 *
 * URL map:
 *   /               → redirect → /home
 *   /home           → ShopView
 *   /explore        → ExploreView
 *   /saved          → SavedView
 *   /messages       → MessagesView
 *   /create         → CreateListingView
 *   /listings       → MapView + FloatingSearch + ListingsFeed
 *   /profile        → ProfileView
 *   /places         → PlacesView
 *   /recents        → RecentsView
 *   /notifications  → NotificationsView
 *   /premium        → PremiumView
 *   /referrals      → ReferralsView
 *   /settings       → SettingsView
 *   /dev-handoff    → DevHandoffView
 *   *               → redirect → /home
 */
import { createBrowserRouter, Navigate, useNavigate } from "react-router";
import { MainLayout }          from "./layouts/MainLayout";
import { useAppContext }        from "./AppContext";
import { ALL_LISTINGS }        from "./components/listingsData";

// ── View imports ──────────────────────────────────────────────────────────────
import { ShopView }            from "./components/ShopView";
import { ExploreView }         from "./components/ExploreView";
import { ExploreV2View }       from "./components/ExploreV2View";
import { SavedView }           from "./components/SavedView";
import { MessagesView }        from "./components/MessagesView";
import { MapView }             from "./components/MapView";
import { FloatingSearch }      from "./components/FloatingSearch";
import { ListingsFeed }        from "./components/ListingsFeed";
import { ProfileView }         from "./components/ProfileView";
import { PlacesView }          from "./components/PlacesView";
import { RecentsView }         from "./components/RecentsView";
import { NotificationsView }   from "./components/NotificationsView";
import { PremiumView }         from "./components/PremiumView";
import { ReferralsView }       from "./components/ReferralsView";
import { SettingsView }        from "./components/SettingsView";
import { DevHandoffView }      from "./components/DevHandoffView";
import { CreateListingDesktopView } from "./components/CreateListingDesktopView";

// ── Create Listing prototype flow (4-screen clickthrough) ─────────────────────
import { CreateListingLayout }          from "./components/create-listing/CreateListingLayout";
import { StartListing }                 from "./components/create-listing/StartListing";
import { CreateListingRequiredFields }  from "./components/create-listing/CreateListingRequiredFields";
import { CreateListingFullDetails }     from "./components/create-listing/CreateListingFullDetails";
import { OrderStep }                    from "./components/create-listing/OrderStep";

// ─── Route wrappers ───────────────────────────────────────────────────────────

function ShopRoute() {
  const navigate = useNavigate();
  const { handleRepost } = useAppContext();
  return (
    <ShopView
      onCardClick={() => navigate("/explore")}
      onRepost={item => { handleRepost(item); navigate("/home"); }}
      onNavigateToExplore={() => navigate("/explore")}
    />
  );
}

function ExploreRoute() {
  const navigate = useNavigate();
  const { handleOpenDM, handleRepost, darkMode, navResetKey } = useAppContext();
  return (
    <ExploreView
      onOpenDM={handleOpenDM}
      onRepost={item => { handleRepost(item); navigate("/home"); }}
      darkMode={darkMode}
      navResetKey={navResetKey}
    />
  );
}

function ExploreV2Route() {
  const navigate = useNavigate();
  const { handleOpenDM, handleRepost, darkMode, navResetKey } = useAppContext();
  return (
    <ExploreV2View
      onOpenDM={handleOpenDM}
      onRepost={item => { handleRepost(item); navigate("/home"); }}
      darkMode={darkMode}
      navResetKey={navResetKey}
    />
  );
}

function SavedRoute() {
  const navigate = useNavigate();
  const { handleOpenDM, handleRepost, darkMode, navResetKey } = useAppContext();
  return (
    <SavedView
      onOpenDM={handleOpenDM}
      onRepost={item => { handleRepost(item); navigate("/home"); }}
      darkMode={darkMode}
      navResetKey={navResetKey}
    />
  );
}

function MessagesRoute() {
  const { conversations, handleSendMessage, handleMarkRead } = useAppContext();
  return (
    <MessagesView
      conversations={conversations}
      onSendMessage={handleSendMessage}
      onMarkRead={handleMarkRead}
    />
  );
}

/** Map view with its floating overlays — all live inside the same relative container */
function ListingsRoute() {
  const {
    darkMode,
    selectedItemId,
    setSelectedItemId,
    previewOpen,
    setPreviewOpen,
    handleOpenDM,
  } = useAppContext();

  const listingPins = ALL_LISTINGS.map(item => ({
    id:    item.id,
    lat:   item.lat,
    lng:   item.lng,
    price: item.price,
  }));

  return (
    <div style={{ display: "contents" }}>
      <MapView
        darkMode={darkMode}
        hideInternalPanel
        previewOpen={previewOpen}
        listingPins={listingPins}
        selectedPinId={selectedItemId}
        hoveredPinId={null}
        onPinSelect={setSelectedItemId}
      />
      <FloatingSearch feedOpen previewOpen={previewOpen} />
      <ListingsFeed
        selectedItemId={selectedItemId}
        onItemSelect={setSelectedItemId}
        onPreviewChange={setPreviewOpen}
        onOpenDM={handleOpenDM}
      />
    </div>
  );
}

function RecentsRoute() {
  const navigate = useNavigate();
  const { handleOpenDM, handleRepost, darkMode, navResetKey } = useAppContext();
  return (
    <RecentsView
      onOpenDM={handleOpenDM}
      onRepost={item => { handleRepost(item); navigate("/home"); }}
      darkMode={darkMode}
      navResetKey={navResetKey}
    />
  );
}

function PlacesRoute() {
  const { darkMode } = useAppContext();
  return <PlacesView darkMode={darkMode} />;
}

function SettingsRoute() {
  const navigate = useNavigate();
  return <SettingsView onNavChange={nav => navigate(`/${nav}`)} />;
}

function CreateListingDesktopRoute() {
  const navigate = useNavigate();
  return <CreateListingDesktopView onNavigate={nav => navigate(`/${nav}`)} />;
}

// ─── Router ───────────────────────────────────────────────────────────────────

export const router = createBrowserRouter([
  {
    path: "/",
    Component: MainLayout,
    children: [
      // Default → home
      { index: true,              element:   <Navigate to="/home" replace />  },

      // Primary nav routes
      { path: "home",             Component: ShopRoute          },
      { path: "explore",          Component: ExploreRoute       },
      { path: "explore-v2",       Component: ExploreV2Route     }, // Mapbox + neighborhood polygons (prototype)
      { path: "saved",            Component: SavedRoute         },
      { path: "messages",         Component: MessagesRoute      },
      { path: "listings",         Component: ListingsRoute      },

      // Secondary nav routes
      { path: "profile",          Component: ProfileView        },
      { path: "places",           Component: PlacesRoute        },
      { path: "recents",          Component: RecentsRoute       },
      { path: "notifications",    Component: NotificationsView  },
      { path: "premium",          Component: PremiumView        },
      { path: "referrals",        Component: ReferralsView      },
      { path: "settings",         Component: SettingsRoute      },

      // Dev handoff — SEO/A11y/LLM audit summary (not shown in nav)
      { path: "dev-handoff",      Component: DevHandoffView     },

      // ── Create Listing prototype flow (/start → /required-fields → /full-details → /order)
      // Pathless layout route wraps all 4 screens with shared form state context.
      {
        Component: CreateListingLayout,
        children: [
          { path: "start",            Component: StartListing                },
          { path: "required-fields",  Component: CreateListingRequiredFields },
          { path: "full-details",     Component: CreateListingFullDetails    },
          { path: "order",            Component: OrderStep                   },
        ],
      },

      // 404 → home
      { path: "*",                element:   <Navigate to="/home" replace />  },
    ],
  },

  // Desktop 1280px Create Listing view — standalone (no MainLayout wrapper)
  // Figma: heZP166tKK0ehljbUCXaoz node 2:8735 "Desktop 1280 - Desktop Nav (Closed)"
  {
    path: "/create-listing",
    Component: CreateListingDesktopRoute,
  },
]);