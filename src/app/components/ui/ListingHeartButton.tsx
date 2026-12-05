import { Heart } from "lucide-react";

// ─── Shared listing heart button ───────────────────────────────────────────────
// variant="overlay"  → absolute-positioned on images, hidden until hover or liked,
//                      white outline heart / red fill when liked; requires parent to
//                      have className="group/heartable"
// variant="inline"   → row button with heart icon + optional like count

interface ListingHeartButtonProps {
  isLiked: boolean;
  onLike: (e: React.MouseEvent) => void;
  count?: number;
  variant?: "overlay" | "inline";
  size?: number;
}

export function ListingHeartButton({
  isLiked,
  onLike,
  count,
  variant = "overlay",
  size = 20,
}: ListingHeartButtonProps) {
  if (variant === "overlay") {
    return (
      <button
        onClick={(e) => { e.stopPropagation(); onLike(e); }}
        className={`absolute top-4 right-4 flex items-center justify-center transition-opacity duration-150 z-10 ${
          isLiked ? "opacity-100" : "opacity-0 group-hover/heartable:opacity-100"
        }`}
      >
        <Heart
          size={size}
          strokeWidth={2}
          className={`transition-all duration-150 drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)] ${
            isLiked ? "fill-red-500 text-red-500" : "text-white dark:text-black"
          }`}
        />
      </button>
    );
  }

  return (
    <button
      onClick={(e) => { e.stopPropagation(); onLike(e); }}
      className="flex items-center gap-1 transition-colors"
    >
      <Heart
        size={19}
        className={
          isLiked
            ? "text-red-500 fill-red-500 transition-transform"
            : "text-zinc-400 dark:text-black hover:text-red-500 transition-transform"
        }
      />
      {count !== undefined && (
        <span style={{ fontSize: "14px" }} className="text-zinc-400">
          {count}
        </span>
      )}
    </button>
  );
}