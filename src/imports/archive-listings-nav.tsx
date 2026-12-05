/**
 * archive-listings-nav.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Archived: March 10, 2026
 * Reason: "Listings" nav destination (id: "listings") removed from Sidebar.tsx
 *         and MobileNav.tsx at user request.
 *
 * What was removed:
 *   1. Sidebar.tsx — menuItems entry:
 *        { id: "listings", label: "Listings", icon: Map }
 *      Also removed `Map` from the lucide-react import (no longer used).
 *
 *   2. MobileNav.tsx — MORE_ITEMS entry:
 *        { id: "listings", label: "Listings", icon: Map, badge: null }
 *      Also removed `Map` from the lucide-react import (no longer used).
 *
 * To restore:
 *   - Re-add `Map` to the lucide-react import in both files.
 *   - Insert the menuItems entry back into Sidebar.tsx (was between "explore" and "places").
 *   - Insert the MORE_ITEMS entry back into MobileNav.tsx (was between "create" and "places").
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ── 1. Sidebar.tsx — menuItems entry ─────────────────────────────────────────
//
// Import to restore (add Map back):
//   import { ..., Map, ... } from "lucide-react";
//
// Entry to restore (insert after "explore"):
//   { id: "listings", label: "Listings", icon: Map },


// ── 2. MobileNav.tsx — MORE_ITEMS entry ──────────────────────────────────────
//
// Import to restore (add Map back):
//   import { ..., Map, ... } from "lucide-react";
//
// Entry to restore (insert after "create"):
//   { id: "listings", label: "Listings", icon: Map, badge: null },
