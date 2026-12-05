import { Search } from "lucide-react";

interface FloatingSearchProps {
  feedOpen: boolean;
  previewOpen: boolean;
}

export function FloatingSearch({ feedOpen, previewOpen }: FloatingSearchProps) {
  const getLeftPosition = () => {
    if (!feedOpen) return "50%";
    if (previewOpen) return `calc(${416 + 380 + 16}px + (100% - ${416 + 380 + 16}px) / 2)`;
    return `calc(${416}px + (100% - ${416}px) / 2)`;
  };

  return (
    <div
      className="hidden md:flex absolute z-[450] pointer-events-none transition-all duration-300 ease-out items-center gap-3"
      style={{
        top: "20px",
        left: getLeftPosition(),
        transform: "translateX(-50%)",
      }}
    >
      {/* Search bar */}
      <div className="pointer-events-auto flex items-center gap-2.5 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200 dark:border-zinc-700 rounded-full px-5 py-3 shadow-lg">
        <Search size={16} className="text-zinc-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search listings..."
          className="w-[400px] bg-transparent text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-500 outline-none"
          style={{ fontSize: "14px" }}
        />
      </div>

      {/* Sign In button */}
      <button
        className="pointer-events-auto flex items-center gap-2 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200 dark:border-zinc-700 rounded-full px-5 py-3 shadow-lg text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
        style={{ fontSize: "14px" }}
      >
        Sign In
      </button>
    </div>
  );
}