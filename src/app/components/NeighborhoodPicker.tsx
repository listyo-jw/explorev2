// ─── NeighborhoodPicker — "Shop by Neighborhood" multi-select (prototype) ────
// Reuses the Explore category-pill look (24px radius, --card / --border tokens).
// Areas are Listyo-drawn zones; neighborhoods nest under the Area they sit in.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MapPin, ChevronDown, ChevronRight, X, Search, Check } from "lucide-react";
import { AREAS, NEIGHBORHOODS, PLACE_BY_ID } from "./geo/places";

interface Props {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  /** Listing count for a place id (respects the other active filters). */
  countFor: (placeId: string) => number;
}

const font = { fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" } as const;

export function NeighborhoodPicker({ selectedIds, onChange, countFor }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const pillRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const active = selectedIds.length > 0;
  const label = !active
    ? "Neighborhoods"
    : selectedIds.length === 1
      ? PLACE_BY_ID.get(selectedIds[0])?.name ?? "1 area"
      : `${PLACE_BY_ID.get(selectedIds[0])?.name} +${selectedIds.length - 1}`;

  useEffect(() => {
    if (!open) return;
    const r = pillRef.current?.getBoundingClientRect();
    if (r) setPos({ top: r.bottom + 8, left: Math.max(8, Math.min(r.left, window.innerWidth - 368)) });
    const onDown = (e: MouseEvent) => {
      if (panelRef.current?.contains(e.target as Node) || pillRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const toggle = (id: string) =>
    onChange(selectedIds.includes(id) ? selectedIds.filter(x => x !== id) : [...selectedIds, id]);

  const q = query.trim().toLowerCase();
  const groups = useMemo(() => AREAS.map(area => {
    const kids = NEIGHBORHOODS.filter(n => n.areaId === area.id);
    const areaHit = !q || area.name.toLowerCase().includes(q);
    const kidHits = q ? kids.filter(n => n.name.toLowerCase().includes(q)) : kids;
    return { area, kids: kidHits, show: areaHit || kidHits.length > 0, forceOpen: !!q && kidHits.length > 0 };
  }).filter(g => g.show), [q]);

  const row = (id: string, name: string, indent: boolean, extra?: React.ReactNode) => {
    const checked = selectedIds.includes(id);
    const count = countFor(id);
    return (
      <div key={id} className="flex items-center gap-2 py-1.5 pr-2 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
        style={{ paddingLeft: indent ? 34 : 8 }} onClick={() => toggle(id)}>
        <span className="flex items-center justify-center rounded"
          style={{ width: 18, height: 18, border: `1.5px solid ${checked ? "var(--sidebar-foreground)" : "var(--border)"}`,
            backgroundColor: checked ? "var(--sidebar-foreground)" : "transparent", flexShrink: 0 }}>
          {checked && <Check size={12} color="var(--card)" strokeWidth={3} />}
        </span>
        <span className="flex-1 truncate" style={{ ...font, fontWeight: indent ? 400 : 600, color: "var(--foreground)" }}>{name}</span>
        <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>{count}</span>
        {extra}
      </div>
    );
  };

  return (
    <>
      <button ref={pillRef} onClick={() => setOpen(o => !o)}
        className="flex-shrink-0 h-[40px] flex items-center gap-1.5 px-3.5 whitespace-nowrap"
        style={{ ...font, fontWeight: "var(--font-weight-medium)", borderRadius: 24,
          border: `1px solid ${active ? "var(--sidebar-foreground)" : "var(--border)"}`,
          backgroundColor: active ? "var(--sidebar-foreground)" : "var(--card)",
          color: active ? "var(--card)" : "var(--foreground)" }}
        aria-haspopup="dialog" aria-expanded={open}>
        <MapPin size={14} />
        <span>{label}</span>
        {active
          ? <X size={14} onClick={e => { e.stopPropagation(); onChange([]); }} aria-label="Clear neighborhoods" />
          : <ChevronDown size={14} />}
      </button>

      {open && createPortal(
        <div ref={panelRef} role="dialog" aria-label="Shop by neighborhood"
          className="fixed z-[3000] shadow-xl"
          style={{ top: pos.top, left: pos.left, width: 360, maxHeight: "70vh", display: "flex", flexDirection: "column",
            backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: 16 }}>
          <div className="p-3 pb-2" style={{ borderBottom: "1px solid var(--border)" }}>
            <div style={{ ...font, fontWeight: 600, color: "var(--foreground)", marginBottom: 8 }}>Shop by neighborhood</div>
            <div className="flex items-center gap-2 px-3 h-9 rounded-full" style={{ border: "1px solid var(--border)" }}>
              <Search size={14} color="var(--muted-foreground)" />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search neighborhoods or areas"
                className="flex-1 bg-transparent outline-none" style={{ ...font, color: "var(--foreground)" }} />
            </div>
            {active && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {selectedIds.map(id => (
                  <button key={id} onClick={() => toggle(id)} className="flex items-center gap-1 px-2.5 h-7 rounded-full"
                    style={{ fontSize: 12, backgroundColor: "var(--sidebar-foreground)", color: "var(--card)" }}>
                    {PLACE_BY_ID.get(id)?.name}<X size={12} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="overflow-y-auto p-2" style={{ flex: 1 }}>
            {groups.map(({ area, kids, forceOpen }) => {
              const isOpen = forceOpen || expanded.has(area.id);
              return (
                <div key={area.id}>
                  {row(area.id, area.name, false, kids.length > 0 && (
                    <button onClick={e => { e.stopPropagation(); setExpanded(s => { const n = new Set(s); n.has(area.id) ? n.delete(area.id) : n.add(area.id); return n; }); }}
                      className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-700" aria-label={isOpen ? "Collapse" : "Expand"}>
                      {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                  ))}
                  {isOpen && kids.map(n => row(n.id, n.name, true))}
                </div>
              );
            })}
            {groups.length === 0 && (
              <div className="p-4 text-center" style={{ ...font, color: "var(--muted-foreground)" }}>No matching neighborhoods</div>
            )}
          </div>

          <div className="flex items-center justify-between p-3" style={{ borderTop: "1px solid var(--border)" }}>
            <button onClick={() => onChange([])} style={{ ...font, color: "var(--muted-foreground)", textDecoration: "underline" }}>Clear</button>
            <span style={{ fontSize: 11, color: "var(--muted-foreground)" }}>Boundaries are approximate</span>
            <button onClick={() => setOpen(false)} className="px-4 h-8 rounded-full"
              style={{ ...font, fontWeight: 600, backgroundColor: "var(--sidebar-foreground)", color: "var(--card)" }}>Done</button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
