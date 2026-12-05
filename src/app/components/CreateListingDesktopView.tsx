/**
 * CreateListingDesktopView.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Route: /create-listing
 *
 * Desktop 1280px layout — "Desktop 1280 - Desktop Nav (Closed)" from Figma
 * file heZP166tKK0ehljbUCXaoz (node 2:8735).
 *
 * Layout:
 *   • 60px collapsed left sidebar (dark)
 *   • 880px scrollable form area
 *   • 340px sticky right preview panel
 *
 * Tokens used: --background, --foreground, --card, --muted, --muted-foreground,
 *   --border, --text-muted, --text-subtle, --radius, --card-padding,
 *   --font-family-base, --text-body2, --text-body3, --text-h6, --text-button-large,
 *   --font-weight-bold, --font-weight-normal, --destructive
 */

import { CSSProperties } from "react";

// ─── Asset URLs (from Figma MCP, valid 7 days) ────────────────────────────────
const AVATAR_URL = "https://www.figma.com/api/mcp/asset/9530f500-ff28-476f-8e54-569190be9d92";
const MAP_TILE_0 = "https://www.figma.com/api/mcp/asset/6a81a46d-2867-438a-8ead-f1c56f1345bd";
const MAP_TILE_1 = "https://www.figma.com/api/mcp/asset/228bcb40-14e5-43b1-ab0f-b342195ecd65";
const MAP_TILE_2 = "https://www.figma.com/api/mcp/asset/7a097926-356b-47b2-95e0-619e7e143398";

// ─── Shared style helpers ─────────────────────────────────────────────────────

const font = (size: string, weight: string = "var(--font-weight-normal)"): CSSProperties => ({
  fontFamily: "var(--font-family-base)",
  fontSize: size,
  fontWeight: weight,
  lineHeight: 1.4,
});

const divider: CSSProperties = {
  height: 1,
  background: "var(--muted)",
  flexShrink: 0,
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionDivider() {
  return <div style={divider} />;
}

/** Generic toggle (off state) */
function Toggle() {
  return (
    <div
      role="switch"
      aria-checked="false"
      style={{
        width: 48,
        height: 26,
        borderRadius: 9999,
        background: "var(--border)", // #d4d4d8 ≈ border token
        padding: "4px 4px",
        flexShrink: 0,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: 18,
          height: 18,
          borderRadius: 9999,
          background: "var(--background)",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.1)",
        }}
      />
    </div>
  );
}

/** Dropdown selector row */
function DropdownRow({ placeholder }: { placeholder: string }) {
  return (
    <div
      style={{
        height: 48,
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        background: "var(--background)",
        display: "flex",
        alignItems: "center",
        padding: "0 12px",
        cursor: "pointer",
        position: "relative",
      }}
    >
      <span style={{ ...font("var(--text-body2)"), color: "var(--muted-foreground)", flex: 1 }}>
        {placeholder}
      </span>
      {/* Chevron */}
      <svg width="15" height="15" viewBox="0 0 15 15" fill="none" style={{ flexShrink: 0 }}>
        <path d="M3 5L7.5 10L12 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

// ─── Sidebar Nav icons (minimal SVG) ─────────────────────────────────────────

function NavIcon({ children, active = false }: { children: React.ReactNode; active?: boolean }) {
  return (
    <div
      style={{
        width: 59,
        height: 49,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: 44,
          height: 40,
          borderRadius: active ? 24 : "var(--radius)",
          background: active ? "#18181b" : "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: active ? "#fff" : "rgba(255,255,255,0.7)",
        }}
      >
        {children}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export interface CreateListingDesktopViewProps {
  onNavigate?: (route: string) => void;
}

export function CreateListingDesktopView({ onNavigate }: CreateListingDesktopViewProps) {
  return (
    <div
      style={{
        width: 1280,
        height: "100vh",
        display: "flex",
        background: "var(--muted)",
        fontFamily: "var(--font-family-base)",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* ── Sidebar (60px) ──────────────────────────────────────────────────── */}
      <aside
        aria-label="Main navigation"
        style={{
          width: 60,
          flexShrink: 0,
          background: "#000", // TODO: missing LDS token — no dark sidebar token in tokens.css
          borderRight: "1px solid rgba(255,255,255,0.12)",
          display: "flex",
          flexDirection: "column",
          height: "100%",
        }}
      >
        {/* Logo */}
        <button
          onClick={() => onNavigate?.("home")}
          aria-label="Listyo home"
          style={{
            width: 59,
            height: 62,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: "var(--radius)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "transparent",
            }}
          >
            <span style={{ ...font("18px", "var(--font-weight-bold)"), color: "#fff" }}>L!</span>
          </div>
        </button>

        {/* Nav links */}
        <nav style={{ flex: 1, overflowY: "auto" }}>
          {/* Home */}
          <NavIcon>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M3 8.5L10 2L17 8.5V17H13V12H7V17H3V8.5Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
            </svg>
          </NavIcon>
          {/* Explore */}
          <NavIcon>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.5" />
              <ellipse cx="10" cy="10" rx="3.5" ry="7.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M2.5 10H17.5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </NavIcon>
          {/* Location */}
          <NavIcon>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 2C7.24 2 5 4.24 5 7c0 4.25 5 11 5 11s5-6.75 5-11c0-2.76-2.24-5-5-5Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <circle cx="10" cy="7" r="2" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </NavIcon>
          {/* Saved */}
          <NavIcon>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M5 3h10a1 1 0 0 1 1 1v13l-6-3-6 3V4a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
            </svg>
          </NavIcon>
          {/* Recents */}
          <NavIcon>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <path d="M6 7h8M6 10h8M6 13h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </NavIcon>
          {/* Referrals */}
          <NavIcon>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="7" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <path d="M2 17c0-2.76 2.24-5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M13 10l4 4-4 4M17 14H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </NavIcon>
          {/* Notifications */}
          <NavIcon>
            <div style={{ position: "relative" }}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 2a6 6 0 0 1 6 6v4l1.5 2H2.5L4 12V8a6 6 0 0 1 6-6Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <path d="M8 16a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
              <span
                style={{
                  position: "absolute",
                  top: -6,
                  left: 12,
                  width: 16,
                  height: 16,
                  borderRadius: 9999,
                  background: "var(--destructive)",
                  color: "#fff",
                  fontSize: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "var(--font-family-base)",
                }}
              >
                3
              </span>
            </div>
          </NavIcon>
          {/* Messages */}
          <NavIcon>
            <div style={{ position: "relative" }}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M3 3h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6l-4 3V4a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
              </svg>
              <span
                style={{
                  position: "absolute",
                  top: -6,
                  left: 12,
                  width: 16,
                  height: 16,
                  borderRadius: 9999,
                  background: "var(--destructive)",
                  color: "#fff",
                  fontSize: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "var(--font-family-base)",
                }}
              >
                6
              </span>
            </div>
          </NavIcon>
          {/* Settings */}
          <NavIcon>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.22 4.22l1.42 1.42M14.36 14.36l1.42 1.42M4.22 15.78l1.42-1.42M14.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </NavIcon>
          {/* Create listing (active) */}
          <NavIcon active>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <rect x="3" y="3" width="14" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10 6v8M6 10h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </NavIcon>
        </nav>

        {/* User avatar footer */}
        <div
          style={{
            height: 65,
            background: "#000", // TODO: missing LDS token — sidebar footer bg
            borderTop: "1px solid rgba(255,255,255,0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <button
            aria-label="Open account menu"
            style={{ background: "transparent", border: "none", cursor: "pointer", padding: 0 }}
          >
            <img
              src={AVATAR_URL}
              alt="Jason W. profile"
              width={40}
              height={40}
              style={{ borderRadius: 9999, objectFit: "cover", display: "block" }}
            />
          </button>
        </div>
      </aside>

      {/* ── Main area ────────────────────────────────────────────────────────── */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Page header */}
        <header
          style={{
            height: 76,
            borderBottom: "1px solid var(--muted)",
            background: "var(--background)",
            padding: "14px 20px 15px",
            display: "flex",
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <h1 style={{ ...font("22px", "var(--font-weight-bold)"), color: "var(--foreground)", margin: 0, lineHeight: 1.25 }}>
              Create Listing
            </h1>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
                <path d="M7 1C5.07 1 3.5 2.57 3.5 4.5c0 2.98 3.5 7.7 3.5 7.7s3.5-4.72 3.5-7.7C10.5 2.57 8.93 1 7 1Z" stroke="var(--text-subtle)" strokeWidth="1.2" fill="none" />
                <circle cx="7" cy="4.5" r="1.2" fill="var(--text-subtle)" />
              </svg>
              <span style={{ ...font("var(--text-body2)"), color: "var(--text-subtle)" }}>
                Austin Metro Area
              </span>
            </div>
          </div>
        </header>

        {/* Form + Preview columns */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

          {/* ── Form column (scrollable) ─────────────────────────────────────── */}
          <div
            style={{
              flex: "880 0 0",
              overflowY: "auto",
              background: "var(--background)",
            }}
          >
            {/* Section: What are you listing? */}
            <section aria-label="Listing title" style={{ padding: "24px 20px 0" }}>
              <h2 style={{ ...font("18px", "var(--font-weight-bold)"), color: "var(--foreground)", margin: "0 0 16px" }}>
                What are you listing?
              </h2>

              {/* Title textarea */}
              <div
                style={{
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  background: "var(--background)",
                  padding: 12,
                  marginBottom: 8,
                  position: "relative",
                }}
              >
                <textarea
                  placeholder="Add a descriptive title for your listing"
                  rows={2}
                  maxLength={100}
                  style={{
                    width: "100%",
                    border: "none",
                    background: "transparent",
                    resize: "none",
                    outline: "none",
                    ...font("var(--text-body2)"),
                    color: "var(--muted-foreground)",
                    fontFamily: "var(--font-family-base)",
                  }}
                />
              </div>
              <div style={{ textAlign: "right", ...font("var(--text-body3)"), color: "var(--muted-foreground)", marginBottom: 12 }}>
                0/100
              </div>

              {/* Helper text */}
              <p style={{ ...font("var(--text-body3)"), color: "var(--text-subtle)", margin: "0 0 24px", lineHeight: 1.6 }}>
                Provide item details like brand, model, condition, and color to help us find the right buyers in the Austin metro area.{" "}
                <a href="#" style={{ color: "inherit", textDecoration: "underline" }}>See prohibited list</a>,{" "}
                <a href="#" style={{ color: "inherit", textDecoration: "underline" }}>recall information</a>,{" "}
                <a href="#" style={{ color: "inherit", textDecoration: "underline" }}>avoiding scams</a>.
              </p>
            </section>

            <SectionDivider />

            {/* Section: Price */}
            <section aria-label="Price" style={{ padding: "20px 20px 0" }}>
              <h2 style={{ ...font("18px", "var(--font-weight-bold)"), color: "var(--foreground)", margin: "0 0 16px" }}>
                Price
              </h2>

              {/* Price input */}
              <div
                style={{
                  height: 48,
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  background: "var(--background)",
                  display: "flex",
                  alignItems: "center",
                  padding: "0 17px",
                  gap: 6,
                  marginBottom: 16,
                }}
              >
                <span style={{ ...font("20px"), color: "var(--text-subtle)" }}>$</span>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  style={{
                    flex: 1,
                    border: "none",
                    background: "transparent",
                    outline: "none",
                    ...font("20px"),
                    color: "var(--border)", // placeholder-ish grey
                    fontFamily: "var(--font-family-base)",
                  }}
                />
              </div>

              {/* Firm on price toggle row */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 24 }}>
                <div>
                  <p style={{ ...font("var(--text-body2)", "var(--font-weight-bold)"), color: "var(--foreground)", margin: "0 0 2px" }}>
                    Firm on price
                  </p>
                  <p style={{ ...font("13px"), color: "var(--text-subtle)", margin: 0 }}>
                    Let potential buyers know you don&rsquo;t want to negotiate the price.
                  </p>
                </div>
                <Toggle />
              </div>
            </section>

            <SectionDivider />

            {/* Section: Photos & Video */}
            <section aria-label="Photos and video" style={{ padding: "20px 20px 0" }}>
              <h2 style={{ ...font("18px", "var(--font-weight-bold)"), color: "var(--foreground)", margin: "0 0 4px" }}>
                Photos &amp; Video
              </h2>
              <p style={{ ...font("var(--text-body3)"), color: "var(--text-subtle)", margin: "0 0 8px" }}>
                Buyers want to see all details and angles.{" "}
                <a href="#" style={{ color: "inherit", textDecoration: "underline" }}>Tips for taking pro photos.</a>
              </p>
              <p style={{ ...font("var(--text-body3)"), color: "var(--text-subtle)", margin: "0 0 12px" }}>
                Photos: 0 · Videos: 0
              </p>

              {/* Photo upload grid */}
              <div style={{ marginBottom: 16 }}>
                <button
                  aria-label="Add photo"
                  style={{
                    width: 130,
                    height: 130,
                    border: "2px dashed var(--border)",
                    borderRadius: 12,
                    background: "transparent",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ color: "var(--muted-foreground)" }}>
                    <rect x="2" y="4" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    <circle cx="7" cy="9" r="1.5" stroke="currentColor" strokeWidth="1.2" fill="none" />
                    <path d="M2 13l4-4 3 3 3-3 4 4" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" fill="none" />
                  </svg>
                  <span style={{ ...font("11px"), color: "var(--muted-foreground)" }}>Add Photo</span>
                </button>
              </div>

              {/* Allow reuse toggle */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 24 }}>
                <div>
                  <p style={{ ...font("var(--text-body2)", "var(--font-weight-bold)"), color: "var(--foreground)", margin: "0 0 2px" }}>
                    Allow Listyo to reuse my photos
                  </p>
                  <p style={{ ...font("var(--text-body3)"), color: "var(--text-subtle)", margin: 0 }}>
                    Allow Listyo to use your photos for marketing purposes.{" "}
                    <a href="#" style={{ color: "inherit", textDecoration: "underline" }}>See details</a>
                  </p>
                </div>
                <Toggle />
              </div>
            </section>

            <SectionDivider />

            {/* Section: Item specifics */}
            <section aria-label="Item specifics" style={{ padding: "20px 20px 0" }}>
              <h2 style={{ ...font("18px", "var(--font-weight-bold)"), color: "var(--foreground)", margin: "0 0 16px" }}>
                Item specifics
              </h2>

              <div style={{ marginBottom: 8 }}>
                <p style={{ ...font("var(--text-body2)", "var(--font-weight-bold)"), color: "var(--foreground)", margin: "0 0 2px" }}>
                  Required
                </p>
                <p style={{ ...font("13px"), color: "var(--text-subtle)", margin: "0 0 12px" }}>
                  Buyers need these details to find your item
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <DropdownRow placeholder="" />
                  <DropdownRow placeholder="" />
                  <DropdownRow placeholder="Select item condition" />
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ flexShrink: 0 }}>
                      <circle cx="6" cy="6" r="5" stroke="var(--muted-foreground)" strokeWidth="1.2" fill="none" />
                      <path d="M6 5v4M6 3.5v.5" stroke="var(--muted-foreground)" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                    <a href="#" style={{ ...font("var(--text-body3)"), color: "var(--muted-foreground)", textDecoration: "underline" }}>
                      See definitions
                    </a>
                  </div>
                </div>
              </div>
              <div style={{ paddingBottom: 24 }} />
            </section>

            <SectionDivider />

            {/* Section: Pick Up Location */}
            <section aria-label="Pick up location" style={{ padding: "20px 20px 0" }}>
              <h2 style={{ ...font("18px", "var(--font-weight-bold)"), color: "var(--foreground)", margin: "0 0 8px" }}>
                Pick Up Location
              </h2>
              <p style={{ ...font("var(--text-body2)"), color: "var(--text-subtle)", margin: "0 0 16px", lineHeight: 1.5 }}>
                Buyers prefer to meet at a safe and convenient location. Pick the closest intersection location you are comfortable with.
                We won&rsquo;t show your location unless you select &ldquo;Show address in listing&rdquo;.
              </p>

              {/* Location picker button */}
              <button
                style={{
                  width: "100%",
                  height: 51,
                  border: "1px solid var(--text-subtle)", // active border
                  borderRadius: 12,
                  background: "var(--background)",
                  display: "flex",
                  alignItems: "center",
                  padding: "0 16px",
                  gap: 12,
                  cursor: "pointer",
                  marginBottom: 12,
                }}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{ flexShrink: 0 }}>
                  <path d="M9 1C6.52 1 4.5 3.02 4.5 5.5c0 3.86 4.5 9.9 4.5 9.9s4.5-6.04 4.5-9.9C13.5 3.02 11.48 1 9 1Z" stroke="var(--text-subtle)" strokeWidth="1.3" fill="none" />
                  <circle cx="9" cy="5.5" r="1.5" fill="var(--text-subtle)" />
                </svg>
                <span style={{ ...font("var(--text-body2)", "var(--font-weight-bold)"), color: "var(--text-subtle)", flex: 1 }}>
                  Pick a Location
                </span>
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                  <path d="M3 5L7.5 10L12 5" stroke="var(--text-subtle)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              {/* Map placeholder */}
              <div
                style={{
                  width: "100%",
                  height: 180,
                  borderRadius: 12,
                  background: "#ddd", // TODO: missing LDS token — map bg
                  overflow: "hidden",
                  position: "relative",
                  marginBottom: 16,
                }}
              >
                <div style={{ display: "flex", position: "absolute", inset: 0, flexWrap: "wrap" }}>
                  <img src={MAP_TILE_0} alt="" style={{ width: "33.33%", height: "50%", objectFit: "cover" }} />
                  <img src={MAP_TILE_1} alt="" style={{ width: "33.33%", height: "50%", objectFit: "cover" }} />
                  <img src={MAP_TILE_2} alt="" style={{ width: "33.33%", height: "50%", objectFit: "cover" }} />
                </div>
                {/* Map pin */}
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 15,
                      background: "#009900", // TODO: missing LDS token — green map pin
                      border: "3px solid #fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="white">
                      <path d="M6 1C4.07 1 2.5 2.57 2.5 4.5c0 2.98 3.5 7 3.5 7s3.5-4.02 3.5-7C9.5 2.57 7.93 1 6 1Z" />
                    </svg>
                  </div>
                  <div style={{ width: 2, height: 7, background: "#009900" }} />
                  <div style={{ width: 5, height: 5, borderRadius: 2.5, background: "#009900" }} />
                </div>
                {/* Leaflet attribution */}
                <div
                  style={{
                    position: "absolute",
                    bottom: 4,
                    right: 4,
                    background: "rgba(255,255,255,0.8)",
                    padding: "2px 5px",
                    ...font("10px"),
                    color: "#0078a8",
                  }}
                >
                  Leaflet
                </div>
              </div>

              {/* Location text */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
                  <path d="M7 1C5.07 1 3.5 2.57 3.5 4.5c0 2.98 3.5 7 3.5 7s3.5-4.02 3.5-7C10.5 2.57 8.93 1 7 1Z" stroke="var(--text-subtle)" strokeWidth="1.2" fill="none" />
                  <circle cx="7" cy="4.5" r="1.2" fill="var(--text-subtle)" />
                </svg>
                <span style={{ ...font("13px"), color: "var(--text-subtle)" }}>Austin Metro Area</span>
              </div>

              {/* Show address toggle */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
                <p style={{ ...font("var(--text-body2)", "var(--font-weight-bold)"), color: "var(--foreground)", margin: 0 }}>
                  Show address in your listing
                </p>
                <Toggle />
              </div>
            </section>

            <SectionDivider />

            {/* Section: Description */}
            <section aria-label="Description" style={{ padding: "20px 20px 0" }}>
              <h2 style={{ ...font("18px", "var(--font-weight-bold)"), color: "var(--foreground)", margin: "0 0 16px" }}>
                Description
              </h2>

              {/* Rich text toolbar */}
              <div
                style={{
                  border: "1px solid var(--border)",
                  borderBottom: "none",
                  borderRadius: "12px 12px 0 0",
                  background: "var(--background)",
                  height: 42,
                  display: "flex",
                  alignItems: "center",
                  padding: "0 12px",
                  gap: 4,
                  overflow: "hidden",
                }}
              >
                {/* Paragraph style dropdown */}
                <div
                  style={{
                    borderRight: "1px solid var(--muted)",
                    paddingRight: 12,
                    marginRight: 8,
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    height: 36,
                    cursor: "pointer",
                  }}
                >
                  <span style={{ ...font("13px"), color: "var(--text-subtle)" }}>Normal</span>
                  <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                    <path d="M2 4L5.5 8L9 4" stroke="var(--text-subtle)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>

                {/* Font size */}
                <div
                  style={{
                    borderRight: "1px solid var(--muted)",
                    paddingRight: 12,
                    marginRight: 4,
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    height: 36,
                    cursor: "pointer",
                  }}
                >
                  <span style={{ ...font("13px"), color: "var(--text-subtle)" }}>13</span>
                  <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                    <path d="M2 4L5.5 8L9 4" stroke="var(--text-subtle)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>

                {/* Format buttons */}
                {["B", "U", "I"].map(label => (
                  <button
                    key={label}
                    aria-label={label === "B" ? "Bold" : label === "U" ? "Underline" : "Italic"}
                    style={{
                      width: 28,
                      height: 28,
                      border: "none",
                      background: "transparent",
                      borderRadius: "var(--radius)",
                      cursor: "pointer",
                      ...font("13px", "var(--font-weight-bold)"),
                      color: "var(--foreground)",
                      fontStyle: label === "I" ? "italic" : "normal",
                      textDecoration: label === "U" ? "underline" : "none",
                    }}
                  >
                    {label}
                  </button>
                ))}

                <button
                  aria-label="Bullet list"
                  style={{ width: 28, height: 28, border: "none", background: "transparent", cursor: "pointer", borderRadius: "var(--radius)" }}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <circle cx="2" cy="4" r="1" fill="var(--foreground)" />
                    <circle cx="2" cy="7" r="1" fill="var(--foreground)" />
                    <circle cx="2" cy="10" r="1" fill="var(--foreground)" />
                    <path d="M5 4h7M5 7h7M5 10h7" stroke="var(--foreground)" strokeWidth="1.2" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              {/* Text area */}
              <textarea
                placeholder="Write a detailed description of your item."
                rows={8}
                maxLength={250}
                style={{
                  width: "100%",
                  border: "1px solid var(--border)",
                  borderTop: "none",
                  borderRadius: "0 0 12px 12px",
                  background: "var(--muted)",
                  padding: 16,
                  resize: "none",
                  outline: "none",
                  ...font("var(--text-body2)"),
                  color: "var(--muted-foreground)",
                  fontFamily: "var(--font-family-base)",
                  boxSizing: "border-box",
                }}
              />
              <div style={{ textAlign: "right", ...font("var(--text-body3)"), color: "var(--muted-foreground)", marginBottom: 24 }}>
                0/250
              </div>
            </section>

            <SectionDivider />

            {/* Terms */}
            <p
              style={{
                ...font("var(--text-body3)"),
                color: "var(--muted-foreground)",
                padding: "14px 20px 16px",
                margin: 0,
                lineHeight: 1.6,
              }}
            >
              By tapping Continue, you accept the Listyo Terms of Use &amp; Privacy Policy and you take responsibility for the listing and the sale of this item.
            </p>

            <SectionDivider />

            {/* CTA buttons */}
            <div style={{ padding: "16px 20px 32px", display: "flex", flexDirection: "column", gap: 8 }}>
              <button
                style={{
                  height: 48,
                  borderRadius: 12,
                  background: "var(--foreground)",
                  color: "var(--background)",
                  border: "none",
                  cursor: "pointer",
                  ...font("var(--text-button-large)", "var(--font-weight-bold)"),
                  fontFamily: "var(--font-family-base)",
                  width: "100%",
                }}
              >
                Continue
              </button>
              <button
                style={{
                  height: 42,
                  borderRadius: 12,
                  background: "var(--background)",
                  color: "var(--foreground)",
                  border: "1px solid var(--muted)",
                  cursor: "pointer",
                  ...font("var(--text-body2)", "var(--font-weight-bold)"),
                  fontFamily: "var(--font-family-base)",
                  width: "100%",
                }}
              >
                Save Draft
              </button>
            </div>
          </div>

          {/* ── Right preview panel (340px) ──────────────────────────────────── */}
          <aside
            aria-label="Listing preview"
            style={{
              width: 340,
              flexShrink: 0,
              borderLeft: "1px solid var(--muted)",
              background: "var(--muted)",
              overflowY: "auto",
            }}
          >
            <div style={{ padding: 20 }}>
              {/* Label */}
              <p
                style={{
                  ...font("var(--text-body3)", "var(--font-weight-bold)"),
                  color: "var(--text-subtle)",
                  letterSpacing: "0.72px",
                  textTransform: "uppercase",
                  margin: "0 0 12px",
                }}
              >
                Listing Preview
              </p>

              {/* Preview card */}
              <div
                style={{
                  border: "1px solid var(--muted)",
                  borderRadius: "var(--radius)",
                  background: "var(--background)",
                  overflow: "hidden",
                  marginBottom: 16,
                }}
              >
                {/* Photo placeholder */}
                <div
                  style={{
                    height: 200,
                    background: "var(--muted)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" style={{ color: "var(--border)" }}>
                    <rect x="2" y="6" width="28" height="20" rx="3" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    <circle cx="11" cy="14" r="3" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    <path d="M2 23l8-6 6 5 5-5 8 7" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" fill="none" />
                  </svg>
                </div>

                {/* Card body */}
                <div style={{ padding: "12px 12px 0" }}>
                  <p style={{ ...font("16px", "var(--font-weight-bold)"), color: "var(--foreground)", margin: "6px 0 6px", lineHeight: 1.4 }}>
                    Your listing title will appear here…
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 12 }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
                      <circle cx="8" cy="8" r="6.5" stroke="var(--muted-foreground)" strokeWidth="1.2" fill="none" />
                      <path d="M8 5v3l2 2" stroke="var(--muted-foreground)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span style={{ ...font("var(--text-body3)"), color: "var(--muted-foreground)" }}>Now</span>
                  </div>

                  {/* Seller row */}
                  <div
                    style={{
                      borderTop: "1px solid var(--muted)",
                      paddingTop: 12,
                      paddingBottom: 12,
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <img
                        src={AVATAR_URL}
                        alt="Jason W."
                        width={40}
                        height={40}
                        style={{ borderRadius: 9999, objectFit: "cover", display: "block" }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          bottom: 0,
                          right: 0,
                          width: 10,
                          height: 10,
                          borderRadius: 9999,
                          background: "#00C950", // TODO: missing LDS token — online indicator green
                          border: "2px solid var(--background)",
                        }}
                      />
                    </div>
                    <div>
                      <p style={{ ...font("var(--text-body2)"), color: "var(--text-subtle)", margin: "0 0 2px" }}>Jason W.</p>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                          <path d="M6 1C4.62 1 3.5 2.12 3.5 3.5c0 2.24 2.5 5.5 2.5 5.5s2.5-3.26 2.5-5.5C8.5 2.12 7.38 1 6 1Z" stroke="var(--muted-foreground)" strokeWidth="1" fill="none" />
                        </svg>
                        <span style={{ ...font("var(--text-body2)"), color: "var(--muted-foreground)" }}>South Congress</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tips card */}
              <div
                style={{
                  border: "1px solid var(--muted)",
                  borderRadius: "var(--radius)",
                  background: "var(--background)",
                  padding: "17px",
                }}
              >
                <p style={{ ...font("13px", "var(--font-weight-bold)"), color: "var(--text-subtle)", margin: "0 0 8px" }}>
                  Tips for a great listing
                </p>
                {[
                  "Add at least 5 photos from multiple angles",
                  "Set a competitive price to sell faster",
                  "Be specific about condition — honesty builds trust",
                  "Respond quickly to messages from buyers",
                ].map(tip => (
                  <div key={tip} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "flex-start" }}>
                    <div
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 9999,
                        background: "#009900", // TODO: missing LDS token — green bullet
                        flexShrink: 0,
                        marginTop: 6,
                      }}
                    />
                    <span style={{ ...font("var(--text-body3)"), color: "var(--text-subtle)", lineHeight: 1.5 }}>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* ── Floating chat button ─────────────────────────────────────────────── */}
      <button
        aria-label="Open chat (6 unread)"
        style={{
          position: "absolute",
          bottom: 76, // 1167px from top → ~76px from bottom of 1243px frame
          right: 16,
          width: 52,
          height: 52,
          borderRadius: 9999,
          background: "#18181b", // TODO: missing LDS token — dark FAB bg
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 10px 15px rgba(0,0,0,0.1), 0 4px 6px rgba(0,0,0,0.1)",
        }}
      >
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" style={{ color: "#fff" }}>
          <path d="M3 3h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H7l-5 4V4a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
        </svg>
        <span
          aria-label="6 unread messages"
          style={{
            position: "absolute",
            top: -4,
            right: -4,
            width: 18,
            height: 18,
            borderRadius: 9999,
            background: "var(--destructive)",
            border: "2px solid var(--background)",
            color: "#fff",
            fontSize: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-family-base)",
          }}
        >
          6
        </span>
      </button>
    </div>
  );
}
