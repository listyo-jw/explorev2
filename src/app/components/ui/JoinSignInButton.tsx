/**
 * JoinSignInButton — shared CTA button for unauthenticated users.
 *
 * Used in: PlacesView, HomeFeed, ExploreView (and any future view that needs it).
 *
 * Props
 * ─────
 *  onClick   — optional click handler (defaults to a no-op)
 *  className — extra Tailwind classes to merge onto the outer wrapper (optional)
 */

interface JoinSignInButtonProps {
  onClick?: () => void;
  className?: string;
}

export function JoinSignInButton({ onClick, className = "" }: JoinSignInButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`h-9 px-4 rounded-full text-white hover:opacity-80 active:opacity-70 transition-opacity whitespace-nowrap flex items-center gap-1.5 flex-shrink-0 ${className}`}
      style={{
        fontSize: "var(--text-body2)",
        fontFamily: "var(--font-family-base)",
        fontWeight: "var(--font-weight-medium)",
        background: "var(--foreground)",
        color: "var(--background)",
      }}
    >
      Join / Sign In
    </button>
  );
}
