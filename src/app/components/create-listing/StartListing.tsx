/**
 * StartListing.tsx  —  Screen 1 of 4
 * ─────────────────────────────────────────────────────────────────────────────
 * Route: /start
 *
 * Based on Figma node 1:4352 (file EofnBGieTwRj9U08mTzXvR)
 *
 * Layout:
 *   • Black StepHeader (LISTYO! logo + location + back)
 *   • White scrollable card:
 *       – "What are you listing?" h1
 *       – Title textarea (max 100 chars, 0/100 counter)
 *       – Upload Photos & Video section (scrollable strip)
 *       – Category dropdown (MUI 56px outlined)
 *       – Subcategory dropdown (MUI 56px outlined)
 *   • Black "Continue" sticky footer button
 *
 * Required: title (non-empty), at least 1 photo, category, subcategory
 */

import { useRef } from "react";
import { useNavigate } from "react-router";
import { Camera, MapPin, X } from "lucide-react";
import { useCreateListingForm, CATEGORIES, SUBCATS } from "./useCreateListingForm";
import {
  StepHeader,
  ScreenWrapper,
  StickyFooter,
  PrimaryButton,
  FloatingInput,
  FloatingSelect,
  FieldError,
} from "./CreateListingShared";

// ─── Screen ───────────────────────────────────────────────────────────────────

export function StartListing() {
  const navigate = useNavigate();
  const { data, errors, update, setErrors, clearErrors } = useCreateListingForm();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const subcatOptions = data.category ? (SUBCATS[data.category] ?? []) : [];

  // ── Photo upload ────────────────────────────────────────────────────────────

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const urls = files.map(f => URL.createObjectURL(f));
    update({ photos: [...data.photos, ...urls].slice(0, 12) });
    e.target.value = "";
  };

  const removePhoto = (index: number) => {
    update({ photos: data.photos.filter((_, i) => i !== index) });
  };

  // ── Validation ──────────────────────────────────────────────────────────────

  const handleContinue = () => {
    const newErrors: typeof errors = {};
    if (!data.title.trim())       newErrors.title      = "Please enter a title.";
    if (data.photos.length === 0) newErrors.category   = "Add at least one photo.";
    if (!data.category)           newErrors.subcategory = "Please select a category.";
    if (data.category && !data.subcategory) newErrors.subcategory = "Please select a subcategory.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      document.getElementById("start-listing-content")?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    clearErrors();
    navigate("/required-fields");
  };

  return (
    <ScreenWrapper>
      <StepHeader step={1} totalSteps={4} />

      {/* Desktop title bar — mirrors the /create page header, hidden on mobile (StepHeader covers it) */}
      <div className="hidden lg:flex flex-shrink-0 items-center border-b border-zinc-100 bg-white px-5 py-3.5">
        <div>
          <p className="text-zinc-900" style={{ fontSize: 18, fontWeight: 800 }}>Create Listing</p>
          <div className="flex items-center gap-1 mt-0.5">
            <MapPin size={12} className="text-zinc-500" />
            <span className="text-zinc-500" style={{ fontSize: 12 }}>Austin Metro Area</span>
          </div>
        </div>
      </div>

      {/* White card — scrollable form content */}
      <div id="start-listing-content" className="flex-1 overflow-y-auto bg-white">

        {/* ── Heading ─────────────────────────────────────────────────────── */}
        <div className="px-5 pt-6 pb-3">
          <h1 className="text-[#212121]" style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.334 }}>
            What are you listing?
          </h1>
          <p className="mt-2 text-[#757575]" style={{ fontSize: 12, lineHeight: 1.5 }}>
            Provide item details like brand, model, condition and color to help us
            find the right buyers in the Austin metro area.{" "}
            <span className="underline cursor-pointer">See prohibited list</span>,{" "}
            <span className="underline cursor-pointer">recall information</span>,{" "}
            <span className="underline cursor-pointer">avoiding scams</span>.
          </p>
        </div>

        {/* ── Title textarea ───────────────────────────────────────────────── */}
        <div className="px-5 pb-4">
          <div
            className={`relative rounded-xl border bg-white transition-colors ${
              errors.title ? "border-red-500" : "border-[rgba(0,0,0,0.23)]"
            }`}
            style={{ minHeight: 120 }}
          >
            <textarea
              value={data.title}
              onChange={e => { update({ title: e.target.value.slice(0, 100) }); clearErrors(); }}
              placeholder="Add a descriptive title for your listing"
              maxLength={100}
              rows={4}
              className="w-full bg-transparent px-3.5 pt-3.5 pb-8 text-[#212121] placeholder:text-[rgba(0,0,0,0.38)] focus:outline-none resize-none"
              style={{ fontSize: 14, lineHeight: 1.5 }}
              aria-label="Listing title"
            />
            {/* Character counter — bottom right */}
            <span
              className="absolute bottom-2.5 right-3 text-[#757575]"
              style={{ fontSize: 12 }}
              aria-live="polite"
            >
              {data.title.length}/100
            </span>
          </div>
          {errors.title && <FieldError message={errors.title} />}
        </div>

        {/* ── Upload Photos & Video ───────────────────────────────────────── */}
        <div className="px-5 pb-5">
          <p className="mb-1 text-[#212121]" style={{ fontSize: 16, fontWeight: 700 }}>
            Upload Photos &amp; Video
          </p>
          <p className="mb-3 text-[#757575]" style={{ fontSize: 12 }}>
            Photos: {data.photos.length}&nbsp;&nbsp;Videos: 0
          </p>

          {/* Horizontal scrollable photo strip */}
          <div
            className="flex gap-2.5 overflow-x-auto pb-1"
            style={{ scrollbarWidth: "thin", scrollbarColor: "#d4d4d8 transparent" }}
            role="list"
            aria-label="Uploaded photos"
          >
            {data.photos.map((src, i) => (
              <div
                key={src}
                role="listitem"
                className="group relative flex-shrink-0 overflow-hidden rounded-lg bg-zinc-100"
                style={{ width: 99, height: 99 }}
              >
                <img
                  src={src}
                  alt={i === 0 ? "Cover photo" : `Photo ${i + 1}`}
                  className="h-full w-full object-cover"
                />
                {/* Cover badge */}
                {i === 0 && (
                  <div className="absolute bottom-0 left-0 right-0 bg-black px-1 py-0.5 text-center text-white"
                    style={{ fontSize: 10, fontWeight: 700 }}>
                    Cover
                  </div>
                )}
                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  aria-label={`Remove photo ${i + 1}`}
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900/70 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <X size={10} color="white" />
                </button>
              </div>
            ))}

            {/* Add photo tile — shown if < 12 photos */}
            {data.photos.length < 12 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Add photo"
                className="flex flex-shrink-0 flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-[#bdbdbd] bg-[#f6f6f6] transition-colors hover:border-[#757575] focus-visible:outline-none focus-visible:border-[#212121]"
                style={{ width: 99, height: 99 }}
              >
                <Camera size={22} className="text-[#424242]" />
                <p className="text-center text-[#424242]" style={{ fontSize: 11, fontWeight: 700 }}>
                  Add photos
                  <br />
                  (12 max)
                </p>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="sr-only"
              aria-hidden="true"
            />
          </div>

          {errors.category && data.photos.length === 0 && (
            <FieldError message={errors.category} />
          )}

          <p className="mt-2 text-[#757575]" style={{ fontSize: 12, lineHeight: 1.5 }}>
            Buyers want to see all details and angles. Upload up to 12 photos.{" "}
            <span className="underline cursor-pointer">Tips for taking good photos.</span>
          </p>
        </div>

        {/* ── Category + Subcategory ───────────────────────────────────────── */}
        <div className="px-5 pb-6 flex flex-col gap-4">
          <FloatingSelect
            label="Category"
            value={data.category}
            onChange={v => {
              update({ category: v, subcategory: "" });
              clearErrors();
            }}
            options={CATEGORIES as unknown as string[]}
            placeholder="Select a Category"
            error={!data.category ? errors.subcategory : undefined}
          />

          {data.category && (
            <div className="animate-in slide-in-from-top-2 duration-200">
              <FloatingSelect
                label="Subcategory"
                value={data.subcategory}
                onChange={v => { update({ subcategory: v }); clearErrors(); }}
                options={subcatOptions}
                placeholder="Select a Subcategory"
                error={data.category && !data.subcategory ? errors.subcategory : undefined}
              />
            </div>
          )}
        </div>

        {/* ── Item Specifics ───────────────────────────────────────────────── */}
        <div className="px-5 pb-5 flex flex-col gap-4">
          <div>
            <p className="mb-1 text-[#212121]" style={{ fontSize: 16, fontWeight: 700 }}>
              Item Specifics
            </p>
            <p className="text-[#757575]" style={{ fontSize: 12, lineHeight: 1.5 }}>
              Help buyers find your item with accurate details.
            </p>
          </div>
          <FloatingInput
            label="Brand"
            value={data.brand}
            onChange={v => update({ brand: v })}
            placeholder="e.g. Apple"
          />
          <FloatingInput
            label="Model"
            value={data.model}
            onChange={v => update({ model: v })}
            placeholder="e.g. Pro 2015"
          />
          <FloatingSelect
            label="Carrier (if applicable)"
            value={data.carrier}
            onChange={v => update({ carrier: v })}
            options={["AT&T", "Verizon", "T-Mobile", "Sprint", "US Cellular", "Cricket", "MetroPCS", "Boost Mobile", "Straight Talk", "Unlocked"]}
            placeholder="Select a Carrier"
          />
        </div>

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
        <PrimaryButton label="Continue" onClick={handleContinue} />
      </StickyFooter>
    </ScreenWrapper>
  );
}
