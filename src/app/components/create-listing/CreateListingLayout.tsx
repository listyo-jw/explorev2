/**
 * CreateListingLayout.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Pathless layout route that wraps all four Create Listing screens with the
 * shared form state context. React Router renders this as a parent, with each
 * screen rendered via <Outlet>.
 *
 * At xl+ breakpoint, renders a two-column layout:
 *   left  — form (flex-1)
 *   right — 340px live "Listing Preview" panel
 *
 * Because this component mounts once and stays mounted while the user navigates
 * between /start → /required-fields → /full-details → /order, the Context
 * state is preserved across all navigations.
 */

import { useState } from "react";
import { Outlet } from "react-router";
import { Camera, MapPin, Lightbulb } from "lucide-react";
import { CreateListingProvider, useCreateListingForm, CONDITIONS } from "./useCreateListingForm";

// ─── Live listing preview panel (xl+ only) ────────────────────────────────────

function ListingPreviewPanel() {
  const { data } = useCreateListingForm();
  const [activeIdx, setActiveIdx] = useState(0);
  const cond = CONDITIONS.find(c => c.value === data.condition);
  const safeIdx = activeIdx < data.photos.length ? activeIdx : 0;
  const displayPhoto = data.photos[safeIdx];

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-[#f5f5f5]">

      {/* Panel header */}
      <div className="px-5 pt-5 pb-3 flex-shrink-0">
        <p className="text-[#212121]" style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Listing Preview
        </p>
      </div>

      {/* Preview card */}
      <div className="mx-5 mb-5 rounded-xl bg-white shadow-sm border border-[rgba(0,0,0,0.08)] overflow-hidden flex-shrink-0">

        {/* Photo area */}
        <div className="relative bg-zinc-100 overflow-hidden" style={{ height: 200 }}>
          {displayPhoto ? (
            <>
              <img src={displayPhoto} alt="" className="w-full h-full object-cover" />
              {/* Thumbnail strip */}
              {data.photos.length > 1 && (
                <div
                  className="absolute bottom-0 left-0 right-0 flex gap-1 px-2 pb-2 overflow-x-auto"
                  style={{ scrollbarWidth: "none" }}
                >
                  {data.photos.map((p, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveIdx(i)}
                      className={`flex-shrink-0 rounded overflow-hidden border-2 transition-all ${
                        i === safeIdx ? "border-white scale-105" : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                      style={{ width: 32, height: 32 }}
                    >
                      <img src={p} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
              {safeIdx === 0 && (
                <span className="absolute top-2 left-2 bg-zinc-900/70 text-white rounded px-1.5 py-0.5" style={{ fontSize: 9, fontWeight: 700 }}>
                  Cover
                </span>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-2">
              <Camera size={28} className="text-zinc-300" />
              <p className="text-zinc-400" style={{ fontSize: 12 }}>Photos will appear here</p>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <p className="text-[#212121] flex-1" style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.4 }}>
              {data.title || <span className="text-[#bdbdbd]">Your listing title…</span>}
            </p>
            <p style={{ fontSize: 17, fontWeight: 800, color: data.price ? "#212121" : "#bdbdbd" }}>
              {data.price ? `$${data.price}` : "—"}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {data.category && (
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[#757575]" style={{ fontSize: 11 }}>
                {data.category}
              </span>
            )}
            {cond && (
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[#757575]" style={{ fontSize: 11 }}>
                {cond.label}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[#9e9e9e]">
            <MapPin size={12} />
            <span style={{ fontSize: 12 }}>Austin Metro Area</span>
          </div>
        </div>
      </div>

      {/* Tips section */}
      <div className="mx-5 mb-5 rounded-xl bg-white border border-[rgba(0,0,0,0.08)] p-4 flex-shrink-0">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb size={16} className="text-[#f59e0b] flex-shrink-0" />
          <p className="text-[#212121]" style={{ fontSize: 13, fontWeight: 700 }}>
            Tips for a great listing
          </p>
        </div>
        <ul className="flex flex-col gap-2">
          {[
            "Use a clear, descriptive title with brand & model.",
            "Upload photos from multiple angles in good lighting.",
            "Set a fair price — check similar listings first.",
            "Add your pickup location to attract nearby buyers.",
          ].map((tip, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-0.5 flex-shrink-0 w-4 h-4 rounded-full bg-[#f5f5f5] flex items-center justify-center text-[#757575]" style={{ fontSize: 10, fontWeight: 700 }}>
                {i + 1}
              </span>
              <p className="text-[#757575]" style={{ fontSize: 12, lineHeight: 1.5 }}>{tip}</p>
            </li>
          ))}
        </ul>
      </div>

    </div>
  );
}

// ─── Inner layout (needs to be inside Provider to access form state) ───────────

function Layout() {
  return (
    <div className="h-full flex overflow-hidden">
      {/* Form column */}
      <div className="flex-1 min-w-0 overflow-hidden">
        <Outlet />
      </div>

      {/* Preview panel — lg+ only */}
      <div className="hidden lg:flex lg:flex-col w-[340px] flex-shrink-0 border-l border-[rgba(0,0,0,0.08)]">
        <ListingPreviewPanel />
      </div>
    </div>
  );
}

// ─── Export ───────────────────────────────────────────────────────────────────

export function CreateListingLayout() {
  return (
    <CreateListingProvider>
      <Layout />
    </CreateListingProvider>
  );
}
