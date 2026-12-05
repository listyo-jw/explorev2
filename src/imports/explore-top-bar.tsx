import { useState, useRef, useEffect } from "react";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  ChevronDown,
  Navigation,
  Check,
} from "lucide-react";

// ── Constants ──────────────────────────────────────────────────────────────────
const QUICK_LOCATIONS = [
  { label: "Austin, TX",        value: "Austin, TX" },
  { label: "Dallas, TX",        value: "Dallas, TX" },
  { label: "Houston, TX",       value: "Houston, TX" },
  { label: "San Antonio, TX",   value: "San Antonio, TX" },
  { label: "New York, NY",      value: "New York, NY" },
  { label: "Los Angeles, CA",   value: "Los Angeles, CA" },
];

const RADIUS_OPTIONS = [
  { label: "5 mi",   value: "5 mi"   },
  { label: "10 mi",  value: "10 mi"  },
  { label: "25 mi",  value: "25 mi"  },
  { label: "50 mi",  value: "50 mi"  },
  { label: "100 mi", value: "100 mi" },
];

// ── Component ──────────────────────────────────────────────────────────────────
export default function ExploreTopBar() {
  const stickyTopBarRef   = useRef<HTMLDivElement>(null);
  const locationPickerRef = useRef<HTMLDivElement>(null);
  const radiusRef         = useRef<HTMLDivElement>(null);

  const [searchQuery,        setSearchQuery]        = useState("");
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [selectedLocation,   setSelectedLocation]   = useState("Austin, TX");
  const [locationCustom,     setLocationCustom]     = useState("");
  const [radiusOpen,         setRadiusOpen]         = useState(false);
  const [radius,             setRadius]             = useState("25 mi");

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!locationPickerRef.current?.contains(e.target as Node)) setLocationPickerOpen(false);
      if (!radiusRef.current?.contains(e.target as Node))         setRadiusOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    // ── Sticky top bar ────────────────────────────────────────────────────────
    <div
      ref={stickyTopBarRef}
      className="absolute top-0 right-0 z-30 pr-4 py-3 border-b"
      style={{
        left: "-1px",
        backgroundColor: "var(--background)",
        borderColor: "var(--border)",
        fontFamily: "'Roboto', sans-serif",
      }}
    >
      <div className="flex items-center gap-1.5">
        <div className="flex items-center" style={{ gap: "6px" }}>

          {/* ── Search box ─────────────────────────────────────────────── */}
          <div
            className="flex items-center gap-2 border"
            style={{
              width: "484px",
              marginLeft: "16px",
              height: "40px",
              borderRadius: "24px",           /* pill */
              paddingLeft: "16px",
              paddingRight: "8px",
              backgroundColor: "var(--background)",
              borderColor: "var(--border)",
            }}
          >
            <Search size={18} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search Listyo..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none placeholder-zinc-400"
              style={{
                fontSize: "var(--text-button-large)",   /* 15px */
                color: "var(--foreground)",
                fontFamily: "'Roboto', sans-serif",
                fontWeight: "var(--font-weight-normal)",
              }}
            />

            {/* Filters button inside search box */}
            <div
              className="flex items-center flex-shrink-0 pl-2 ml-1"
              style={{ borderLeft: "1px solid var(--border)" }}
            >
              <button
                className="flex items-center justify-center w-7 h-7 transition-colors"
                style={{
                  borderRadius: "var(--radius)",        /* 4px */
                  color: "var(--muted-foreground)",
                }}
                aria-label="Filters"
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                <SlidersHorizontal size={15} />
              </button>
            </div>
          </div>

          {/* ── Location picker ────────────────────────────────────────── */}
          <div ref={locationPickerRef} className="relative flex-shrink-0 ml-4">
            <button
              onClick={e => { e.stopPropagation(); setLocationPickerOpen(o => !o); }}
              className="flex flex-col items-start px-3 py-1.5 transition-colors"
              style={{ borderRadius: "var(--radius)", fontFamily: "'Roboto', sans-serif" }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <span style={{ fontSize: "var(--text-label)", color: "var(--muted-foreground)", lineHeight: 1.2 }}>
                Near You
              </span>
              <div className="flex items-center gap-2">
                <MapPin size={16} style={{ color: "#090", flexShrink: 0 }} />
                <span
                  className="whitespace-nowrap"
                  style={{
                    fontSize: "var(--text-button-large)",
                    fontWeight: "var(--font-weight-medium)",
                    color: "var(--foreground)",
                    marginLeft: "-4px",
                  }}
                >
                  {selectedLocation.split(",")[0]}
                </span>
                <ChevronDown size={16} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
              </div>
            </button>

            {/* Location dropdown */}
            {locationPickerOpen && (
              <div
                className="absolute top-full mt-2 right-0 shadow-xl z-50"
                style={{
                  minWidth: 230,
                  borderRadius: "var(--radius)",
                  overflow: "hidden",
                  backgroundColor: "var(--popover)",
                  border: "1px solid var(--border)",
                }}
              >
                {/* Use current location */}
                <button
                  className="w-full flex items-center gap-2.5 px-4 py-3 transition-colors text-left"
                  style={{
                    fontSize: "var(--text-label)",
                    borderBottom: "1px solid var(--border)",
                    fontFamily: "'Roboto', sans-serif",
                    color: "var(--foreground)",
                  }}
                  onClick={() => { setSelectedLocation("Current Location"); setLocationPickerOpen(false); }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  <Navigation size={13} style={{ color: "#090", flexShrink: 0 }} />
                  <span>Use current location</span>
                </button>

                {/* Quick locations */}
                {QUICK_LOCATIONS.map(loc => (
                  <button
                    key={loc.value}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 transition-colors text-left"
                    style={{
                      fontSize: "var(--text-label)",
                      fontFamily: "'Roboto', sans-serif",
                      backgroundColor: selectedLocation === loc.value ? "var(--muted)" : "transparent",
                      color: selectedLocation === loc.value ? "var(--foreground)" : "var(--muted-foreground)",
                    }}
                    onClick={() => { setSelectedLocation(loc.value); setLocationPickerOpen(false); }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = selectedLocation === loc.value ? "var(--muted)" : "transparent")}
                  >
                    <MapPin size={12} style={{ flexShrink: 0, color: selectedLocation === loc.value ? "#090" : "var(--muted-foreground)" }} />
                    <span>{loc.label}</span>
                    {selectedLocation === loc.value && (
                      <Check size={12} style={{ marginLeft: "auto", color: "#090", flexShrink: 0 }} />
                    )}
                  </button>
                ))}

                {/* Custom city/zip entry */}
                <div
                  className="px-3 py-2.5"
                  style={{ borderTop: "1px solid var(--border)" }}
                >
                  <div
                    className="flex items-center gap-2 px-3 py-1.5"
                    style={{ backgroundColor: "var(--muted)", borderRadius: "24px" }}
                  >
                    <Search size={12} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                    <input
                      type="text"
                      placeholder="Enter city or zip…"
                      value={locationCustom}
                      onChange={e => setLocationCustom(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === "Enter" && locationCustom.trim()) {
                          setSelectedLocation(locationCustom.trim());
                          setLocationPickerOpen(false);
                          setLocationCustom("");
                        }
                      }}
                      className="flex-1 bg-transparent outline-none placeholder-zinc-400"
                      style={{
                        fontSize: "var(--text-label)",
                        fontFamily: "'Roboto', sans-serif",
                        color: "var(--foreground)",
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── Radius picker ──────────────────────────────────────────── */}
          <div ref={radiusRef} className="relative flex-shrink-0 ml-3">
            <button
              onClick={e => { e.stopPropagation(); setRadiusOpen(o => !o); }}
              className="flex flex-col items-start px-3 py-1.5 transition-colors"
              style={{ borderRadius: "var(--radius)", fontFamily: "'Roboto', sans-serif" }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <span style={{ fontSize: "var(--text-label)", color: "var(--muted-foreground)", lineHeight: 1.2 }}>
                Radius
              </span>
              <div className="flex items-center gap-2">
                <span
                  className="whitespace-nowrap"
                  style={{
                    fontSize: "var(--text-button-large)",
                    fontWeight: "var(--font-weight-medium)",
                    color: "var(--foreground)",
                  }}
                >
                  {radius}
                </span>
                <ChevronDown size={16} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
              </div>
            </button>

            {/* Radius dropdown */}
            {radiusOpen && (
              <div
                className="absolute top-full mt-2 right-0 shadow-xl overflow-hidden"
                style={{
                  minWidth: 100,
                  borderRadius: "var(--radius)",
                  zIndex: 9999,
                  backgroundColor: "var(--popover)",
                  border: "1px solid var(--border)",
                }}
              >
                {RADIUS_OPTIONS.map(option => (
                  <button
                    key={option.value}
                    className="w-full px-4 py-2.5 transition-colors text-left"
                    style={{
                      fontSize: "var(--text-label)",
                      fontFamily: "'Roboto', sans-serif",
                      backgroundColor: radius === option.value ? "var(--muted)" : "transparent",
                      color: radius === option.value ? "var(--foreground)" : "var(--muted-foreground)",
                    }}
                    onClick={() => { setRadius(option.value); setRadiusOpen(false); }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = radius === option.value ? "var(--muted)" : "transparent")}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>{/* end left cluster */}

        {/* ── Join / Sign In ─────────────────────────────────────────────── */}
        <div className="flex-1 flex justify-end">
          <button
            className="h-10 px-5 transition-colors whitespace-nowrap flex items-center button-large"
            style={{
              borderRadius: "24px",
              backgroundColor: "var(--foreground)",
              color: "var(--background)",
            }}
            onMouseEnter={e => (e.currentTarget.style.opacity = "0.85")}
            onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
          >
            Join/Sign In
          </button>
        </div>

      </div>
    </div>
  );
}