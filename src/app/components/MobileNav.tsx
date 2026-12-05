/**
 * MobileNav.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * The slide-in mobile sidebar has been removed from this component.
 * Mobile navigation is now handled by the #mobile-sidebar inside
 * ListingsScrollPanel.tsx (and equivalent views).
 *
 * This file is kept as a no-op shell so MainLayout.tsx continues to compile
 * without changes. The props interface is preserved for compatibility.
 */

interface MobileNavProps {
  activeNav: string;
  onNavChange: (nav: string) => void;
  messagesUnread?: number;
  notificationsUnread?: number;
  darkMode?: boolean;
  onDarkModeToggle?: () => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MobileNav(_props: MobileNavProps) {
  return null;
}
