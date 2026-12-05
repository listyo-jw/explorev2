/**
 * CreateListingFullDetails.tsx  —  Screen 3 of 4
 * ─────────────────────────────────────────────────────────────────────────────
 * Route: /full-details
 *
 * Optional additional details:
 *   • Summary card  — read-only preview with Edit link
 *   • Description   — textarea (optional, max 500 chars)
 *   • Delivery      — pickup / shipping toggles
 *   • Pick Up Location — text input + show-address toggle
 *   • Tags          — chip input for keywords (max 10)
 *
 * Back → /required-fields  |  Continue → /order  |  Save as Draft → /home
 */

import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { MapPin, X } from "lucide-react";
import { useCreateListingForm, CONDITIONS } from "./useCreateListingForm";
import {
  StepHeader,
  ScreenWrapper,
  StickyFooter,
  PrimaryButton,
  SecondaryButton,
  FloatingTextarea,
  Toggle,
  SectionDivider,
} from "./CreateListingShared";

// ─── Summary card ─────────────────────────────────────────────────────────────

function SummaryCard() {
  const navigate = useNavigate();
  const { data } = useCreateListingForm();
  const cond = CONDITIONS.find(c => c.value === data.condition);
  const coverPhoto = data.photos[0];

  return (
    <div className="mx-5 mt-5 rounded-xl border border-[rgba(0,0,0,0.12)] bg-[#f5f5f5] overflow-hidden">
      <div className="flex items-center gap-3 p-3">
        {/* Thumbnail */}
        <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-zinc-200">
          {coverPhoto ? (
            <img src={coverPhoto} alt="Cover" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-zinc-400" style={{ fontSize: 22 }}>
              📷
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <p className="truncate text-[#212121]" style={{ fontSize: 14, fontWeight: 700 }}>
            {data.title || "Untitled listing"}
          </p>
          <p className="mt-0.5 text-[#212121]" style={{ fontSize: 15, fontWeight: 800 }}>
            {data.price ? `$${data.price}` : "—"}
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            {data.category && (
              <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-[#757575]" style={{ fontSize: 11 }}>
                {data.category}
              </span>
            )}
            {cond && (
              <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-[#757575]" style={{ fontSize: 11 }}>
                {cond.label}
              </span>
            )}
          </div>
        </div>

        {/* Edit link */}
        <button
          type="button"
          onClick={() => navigate("/required-fields")}
          className="flex-shrink-0 text-[#1e88e5] underline transition-colors hover:opacity-80"
          style={{ fontSize: 13, fontWeight: 700 }}
          aria-label="Edit item details"
        >
          Edit
        </button>
      </div>
    </div>
  );
}

// ─── Tag chip input ───────────────────────────────────────────────────────────

function TagInput() {
  const { data, update } = useCreateListingForm();
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const addTag = (raw: string) => {
    const tag = raw.trim().toLowerCase();
    if (!tag || data.tags.includes(tag) || data.tags.length >= 10) return;
    update({ tags: [...data.tags, tag] });
    setInputValue("");
  };

  const removeTag = (tag: string) => {
    update({ tags: data.tags.filter(t => t !== tag) });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === "Backspace" && inputValue === "" && data.tags.length > 0) {
      removeTag(data.tags[data.tags.length - 1]);
    }
  };

  return (
    <div>
      <div
        className="flex min-h-[56px] flex-wrap gap-1.5 rounded-xl border border-[rgba(0,0,0,0.23)] bg-white px-3.5 py-2 cursor-text transition-colors focus-within:border-[#212121]"
        onClick={() => inputRef.current?.focus()}
        role="group"
        aria-label="Tags input"
      >
        {data.tags.map(tag => (
          <span
            key={tag}
            className="flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[#424242]"
            style={{ fontSize: 13, fontWeight: 500 }}
          >
            {tag}
            <button
              type="button"
              onClick={e => { e.stopPropagation(); removeTag(tag); }}
              aria-label={`Remove tag ${tag}`}
              className="ml-0.5 rounded-full hover:text-[#212121]"
            >
              <X size={11} />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => { if (inputValue.trim()) addTag(inputValue); }}
          placeholder={data.tags.length === 0 ? "Add keywords, press Enter…" : ""}
          className="min-w-[120px] flex-1 bg-transparent text-[#212121] placeholder:text-[rgba(0,0,0,0.38)] focus:outline-none"
          style={{ fontSize: 14 }}
          aria-label="Add tag"
          maxLength={30}
        />
      </div>
      <p className="mt-1 px-0.5 text-[#757575]" style={{ fontSize: 12 }}>
        Up to 10 tags · Press Enter or comma to add
      </p>
    </div>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export function CreateListingFullDetails() {
  const navigate = useNavigate();
  const { data, update } = useCreateListingForm();

  return (
    <ScreenWrapper>
      <StepHeader step={3} totalSteps={4} onBack={() => navigate("/required-fields")} />

      {/* White scrollable form content */}
      <div className="flex-1 overflow-y-auto bg-white">

        {/* Required fields summary card */}
        <SummaryCard />

        <SectionDivider />

        {/* ── Description ─────────────────────────────────────────────────── */}
        <section className="px-5 py-5" aria-label="Description">
          <h2 className="mb-1 text-[#212121]" style={{ fontSize: 18, fontWeight: 700 }}>
            Description
          </h2>
          <p className="mb-4 text-[#757575]" style={{ fontSize: 13, lineHeight: 1.5 }}>
            Optional — help buyers understand what makes your item special.
          </p>
          <FloatingTextarea
            label="Item description"
            value={data.description}
            onChange={v => update({ description: v.slice(0, 500) })}
            placeholder="Write a detailed description of your item…"
            maxLength={500}
            rows={5}
          />
        </section>

        <SectionDivider />

        {/* ── Delivery Options ─────────────────────────────────────────────── */}
        <section className="px-5 py-5" aria-label="Delivery options">
          <h2 className="mb-4 text-[#212121]" style={{ fontSize: 18, fontWeight: 700 }}>
            Delivery Options
          </h2>
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[#212121]" style={{ fontSize: 15, fontWeight: 600 }}>
                  Local Pickup
                </p>
                <p className="text-[#757575]" style={{ fontSize: 13, lineHeight: 1.5 }}>
                  Buyer meets you at your location.
                </p>
              </div>
              <Toggle
                checked={data.deliveryPickup}
                onChange={v => update({ deliveryPickup: v })}
                label="Local pickup"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[#212121]" style={{ fontSize: 15, fontWeight: 600 }}>
                  Shipping
                </p>
                <p className="text-[#757575]" style={{ fontSize: 13, lineHeight: 1.5 }}>
                  Ship the item to the buyer.
                </p>
              </div>
              <Toggle
                checked={data.deliveryShipping}
                onChange={v => update({ deliveryShipping: v })}
                label="Shipping"
              />
            </div>
          </div>
        </section>

        <SectionDivider />

        {/* ── Pick Up Location ─────────────────────────────────────────────── */}
        <section className="px-5 py-5" aria-label="Pick up location">
          <h2 className="mb-2 text-[#212121]" style={{ fontSize: 18, fontWeight: 700 }}>
            Pick Up Location
          </h2>
          <p className="mb-3 text-[#757575]" style={{ fontSize: 13, lineHeight: 1.5 }}>
            Buyers prefer to meet at a safe, public location. Pick the closest
            intersection or landmark.
          </p>
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-[rgba(0,0,0,0.23)] bg-white px-3.5 py-3 focus-within:border-[#212121]">
            <MapPin size={18} className="flex-shrink-0 text-[#757575]" />
            <input
              type="text"
              value={data.location}
              onChange={e => update({ location: e.target.value })}
              placeholder="Enter a location…"
              aria-label="Pick up location"
              className="flex-1 bg-transparent text-[#212121] placeholder:text-[rgba(0,0,0,0.38)] focus:outline-none"
              style={{ fontSize: 14 }}
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <p className="text-[#424242]" style={{ fontSize: 14, fontWeight: 600 }}>
              Show address in listing
            </p>
            <Toggle
              checked={data.showAddress}
              onChange={v => update({ showAddress: v })}
              label="Show address in listing"
            />
          </div>
        </section>

        <SectionDivider />

        {/* ── Tags ─────────────────────────────────────────────────────────── */}
        <section className="px-5 py-5" aria-label="Tags and keywords">
          <h2 className="mb-1 text-[#212121]" style={{ fontSize: 18, fontWeight: 700 }}>
            Tags &amp; Keywords
          </h2>
          <p className="mb-4 text-[#757575]" style={{ fontSize: 13, lineHeight: 1.5 }}>
            Optional — help buyers find your listing in search.
          </p>
          <TagInput />
        </section>

        {/* ── Legal ────────────────────────────────────────────────────────── */}
        <div className="px-5 pb-6">
          <p className="text-[#757575]" style={{ fontSize: 12, lineHeight: 1.6 }}>
            By continuing you accept the Listyo{" "}
            <span className="cursor-pointer underline text-[#424242]">Terms of Use</span>{" "}
            &amp;{" "}
            <span className="cursor-pointer underline text-[#424242]">Privacy Policy</span>.
          </p>
        </div>

      </div>

      {/* Sticky footer */}
      <StickyFooter>
        <PrimaryButton label="Continue" onClick={() => navigate("/order")} />
        <div className="mt-2">
          <SecondaryButton label="Save as Draft" onClick={() => navigate("/home")} />
        </div>
      </StickyFooter>
    </ScreenWrapper>
  );
}
