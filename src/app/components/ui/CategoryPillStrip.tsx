import { useState, useRef, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface CategoryDef {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface CategoryPillStripProps {
  categories: CategoryDef[];
  selectedCategory: string;
  onCategoryChange: (id: string) => void;
  /** "sm" = 12px text / py-2, "md" = 13px text / py-2.5 (default) */
  size?: "sm" | "md";
  height?: number; // container height in px (default 72)
}

export function CategoryPillStrip({
  categories,
  selectedCategory,
  onCategoryChange,
  size = "md",
  height = 72,
}: CategoryPillStripProps) {
  const [canScrollLeft,  setCanScrollLeft ] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const pillsRef = useRef<HTMLDivElement>(null);

  const small = size === "sm";

  const updateScrollState = useCallback(() => {
    const el = pillsRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
  }, []);

  /** Accumulate width of up to 2 pills in the given direction */
  const calcScrollAmount = useCallback((direction: 1 | -1): number => {
    const el = pillsRef.current;
    if (!el) return 220;
    const GAP   = small ? 6 : 8;
    const pills = Array.from(el.children) as HTMLElement[];
    if (!pills.length) return 220;
    const scrollLeft = el.scrollLeft;
    const visibleEnd = scrollLeft + el.clientWidth;
    let amount = 0;
    let count  = 0;
    if (direction === 1) {
      for (const pill of pills) {
        if (pill.offsetLeft + pill.offsetWidth > visibleEnd - 8) {
          amount += pill.offsetWidth + GAP;
          count++;
          if (count >= 2) break;
        }
      }
    } else {
      for (const pill of [...pills].reverse()) {
        if (pill.offsetLeft < scrollLeft + 8) {
          amount += pill.offsetWidth + GAP;
          count++;
          if (count >= 2) break;
        }
      }
    }
    return amount > 0 ? amount : 220;
  }, [small]);

  const scrollLeft = useCallback(() => {
    const el = pillsRef.current;
    if (!el) return;
    const amount = calcScrollAmount(-1);
    const next   = el.scrollLeft - amount;
    const firstPill = el.children[0] as HTMLElement | undefined;
    const threshold = firstPill ? firstPill.offsetWidth + 8 : 80;
    const target = next < threshold ? 0 : next;
    if (target === 0) {
      // Snap instantly to origin — no smooth animation — so the "All" pill
      // and the chevron never coexist in an intermediate state.
      el.scrollLeft = 0;
      setCanScrollLeft(false);
      updateScrollState();
    } else {
      el.scrollTo({ left: target, behavior: "smooth" });
    }
  }, [calcScrollAmount, updateScrollState]);

  const scrollRight = useCallback(() => {
    const el = pillsRef.current;
    if (!el) return;
    const amount    = calcScrollAmount(1);
    const maxScroll = el.scrollWidth - el.clientWidth;
    const next      = el.scrollLeft + amount;
    el.scrollTo({ left: next >= maxScroll ? maxScroll : next, behavior: "smooth" });
  }, [calcScrollAmount]);

  useEffect(() => {
    const el = pillsRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    setCanScrollLeft(false);
    const timer = setTimeout(() => updateScrollState(), 100);
    const ro    = new ResizeObserver(() => updateScrollState());
    ro.observe(el);
    return () => { ro.disconnect(); clearTimeout(timer); };
  }, [updateScrollState]);

  const allCat   = categories.find(c => c.id === "all");
  const restCats = categories.filter(c => c.id !== "all");

  const pillClass = (active: boolean) =>
    `flex-shrink-0 flex items-center gap-1.5 border shadow-sm transition-colors whitespace-nowrap ${
      small ? "px-3 py-2" : "px-4 py-2.5"
    } ${
      active
        ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100"
        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
    }`;

  const allPillClass = (active: boolean) =>
    `flex-shrink-0 flex items-center gap-1.5 border shadow-sm transition-colors whitespace-nowrap ${
      small ? "px-3 py-2" : "px-4 py-2.5"
    } ${
      active
        ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100"
        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
    }`;

  const pillStyle: React.CSSProperties = {
    fontSize: small ? "12px" : "13px",
    borderRadius: "24px",
    fontFamily: "var(--font-family-base)",
    fontWeight: 500,
  };

  // Gradient overlay width — wide enough to fully hide pills scrolling behind
  const FADE_W = 72;

  return (
    <div
      className="flex-shrink-0 flex items-center"
      style={{ height, padding: 0, overflowX: "clip" }}
    >
      {/* "All" pill — pinned left; hidden once user has scrolled (left chevron takes its place) */}
      {allCat && !canScrollLeft && (
        <button
          onClick={() => onCategoryChange("all")}
          className={allPillClass(selectedCategory === "all")}
          style={{ ...pillStyle, marginLeft: 12, flexShrink: 0 }}
        >
          {allCat.label}
        </button>
      )}

      {/* Scrollable pill strip — fills remaining width */}
      <div className="flex-1 min-w-0 relative" style={{ marginLeft: 8, overflowX: "clip" }}>
        {/* The actual scrollable row */}
        <div
          ref={pillsRef}
          onScroll={updateScrollState}
          className={`flex items-center ${small ? "gap-1.5" : "gap-2"} overflow-x-auto`}
          style={{ scrollbarWidth: "none", paddingRight: 8, paddingTop: 4, paddingBottom: 4 }}
        >
          {restCats.map(cat => (
            <button
              key={cat.id}
              onClick={() => onCategoryChange(cat.id)}
              className={pillClass(selectedCategory === cat.id)}
              style={pillStyle}
            >
              {cat.icon}
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* ── Left chevron overlay ─────────────────────────────────────────
            Rendered when scrolled right. A gradient panel sits over the pills
            so they are fully masked as they pass underneath.                */}
        {canScrollLeft && (
          <div
            className="absolute left-0 top-0 bottom-0 flex items-center pointer-events-none"
            style={{ width: FADE_W }}
          >
            {/* Gradient mask — uses design-system background var, auto light/dark */}
            <div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(to right, var(--background) 48%, transparent 100%)",
              }}
            />
            {/* Button — sits on top of gradient */}
            <button
              onClick={scrollLeft}
              className="relative flex-shrink-0 w-10 h-10 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-md flex items-center justify-center transition-all duration-200 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer pointer-events-auto"
              style={{ marginLeft: 2 }}
              aria-label="Scroll categories left"
            >
              <ChevronLeft size={small ? 12 : 13} />
            </button>
          </div>
        )}

        {/* ── Right chevron overlay ────────────────────────────────────────
            Always rendered when more pills are off-screen to the right.    */}
        {canScrollRight && (
          <div
            className="absolute right-0 top-0 bottom-0 flex items-center justify-end pointer-events-none"
            style={{ width: FADE_W }}
          >
            {/* Gradient mask — uses design-system background var, auto light/dark */}
            <div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(to left, var(--background) 48%, transparent 100%)",
              }}
            />
            {/* Button */}
            <button
              onClick={scrollRight}
              className="relative flex-shrink-0 w-10 h-10 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-md flex items-center justify-center transition-colors text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer pointer-events-auto"
              style={{ marginRight: 4 }}
              aria-label="Scroll categories right"
            >
              <ChevronRight size={small ? 12 : 13} />
            </button>
          </div>
        )}
      </div>

      {/* Small right margin */}
      <div className="flex-shrink-0 w-2" />
    </div>
  );
}