/**
 * MobileSidebarContext.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for the mobile sidebar open/close state.
 * Any component (hamburger button, backdrop, nav items) can read or mutate
 * this state without prop-drilling.
 */
import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

interface MobileSidebarContextValue {
  isOpen: boolean;
  open:   () => void;
  close:  () => void;
  toggle: () => void;
}

const MobileSidebarContext = createContext<MobileSidebarContextValue>({
  isOpen: false,
  open:   () => {},
  close:  () => {},
  toggle: () => {},
});

export function MobileSidebarProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const open   = useCallback(() => setIsOpen(true),  []);
  const close  = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen(v => !v), []);
  return (
    <MobileSidebarContext.Provider value={{ isOpen, open, close, toggle }}>
      {children}
    </MobileSidebarContext.Provider>
  );
}

export function useMobileSidebar() {
  return useContext(MobileSidebarContext);
}
