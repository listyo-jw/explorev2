/**
 * FloatingJoinButton — a shared wrapper that renders JoinSignInButton
 * as a fixed element anchored 16px from the top-right of the viewport,
 * above all Leaflet layers (z-index 1100).
 *
 * Used identically on: HomeView, ExploreView, PlacesView.
 * Use ExploreView as the canonical reference for positioning.
 */
import { JoinSignInButton } from "./JoinSignInButton";

interface FloatingJoinButtonProps {
  onClick?: () => void;
}

export function FloatingJoinButton({ onClick }: FloatingJoinButtonProps) {
  return (
    <div
      style={{
        position: "fixed",
        top: 16,
        right: 16,
        zIndex: 1100,
        pointerEvents: "auto",
      }}
    >
      <JoinSignInButton onClick={onClick} />
    </div>
  );
}
