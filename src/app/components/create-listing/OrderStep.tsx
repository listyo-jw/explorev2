/**
 * OrderStep.tsx  —  Screen 4 of 4
 * ─────────────────────────────────────────────────────────────────────────────
 * Route: /order
 *
 * Based on Figma nodes 1:4925 (Confirm & Pay) and 1:4826 (Confirmation)
 * from file EofnBGieTwRj9U08mTzXvR.
 *
 * Layout:
 *   • Listing summary card
 *   • Order Summary table (Details + Price + Total)
 *   • Duration dropdown (7 Day $9.99 / 14 Day $14.99 / 30 Day $19.99)
 *   • Payment section (Card Number, MM/YY, CVC, Zip Code)
 *   • "Save this payment method" checkbox
 *   • Location preview
 *   • Legal text
 *   • "Authorize Payment" button
 *
 * Post-submit → Confirmation modal (Figma 1:4826):
 *   Confirmation ID, listing live date, "Create New Listing" + "Manage Listings"
 *
 * TODO: Wire to backend payment/listing API.
 */

import { useState } from "react";
import { useNavigate } from "react-router";
import { MapPin, CheckCircle2 } from "lucide-react";
import { useCreateListingForm, LISTING_DURATIONS, CONDITIONS } from "./useCreateListingForm";
import {
  StepHeader,
  ScreenWrapper,
  StickyFooter,
  PrimaryButton,
  SecondaryButton,
  FloatingInput,
  FloatingSelect,
  SectionDivider,
} from "./CreateListingShared";

// ─── Confirmation modal (Figma 1:4826) ────────────────────────────────────────

function ConfirmationModal({
  onCreateNew,
  onManage,
}: {
  onCreateNew: () => void;
  onManage: () => void;
}) {
  const { data } = useCreateListingForm();
  const dur = LISTING_DURATIONS.find(d => d.value === data.listingDuration) ?? LISTING_DURATIONS[0];
  const coverPhoto = data.photos[0];

  // Expiry date: today + duration days
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + Number(dur.value));
  const expiryStr = expiry.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Order Confirmation"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-2xl animate-in slide-in-from-bottom-4 duration-300 overflow-hidden">
        {/* Header */}
        <div className="bg-black px-5 py-4">
          <div className="flex items-center gap-1.5">
            <MapPin size={13} className="text-[rgba(255,255,255,0.6)]" />
            <span className="text-[rgba(255,255,255,0.7)]" style={{ fontSize: 13 }}>Austin Metro Area</span>
          </div>
          <h2 className="mt-1 text-white" style={{ fontSize: 22, fontWeight: 700 }}>
            Order Confirmation
          </h2>
        </div>

        <div className="px-5 py-4">
          {/* Success icon + message */}
          <div className="flex items-start gap-3 mb-4">
            <CheckCircle2 size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
            <p className="text-[#424242]" style={{ fontSize: 14, lineHeight: 1.5 }}>
              Your listing is now live and will expire on{" "}
              <strong>{expiryStr}</strong>. Thanks for using Listyo!
            </p>
          </div>

          {/* Confirmation ID */}
          <p className="mb-4 text-[#212121]" style={{ fontSize: 14, fontWeight: 700 }}>
            Confirmation ID: {Math.random().toString(36).slice(2, 8).toUpperCase()}
          </p>

          {/* Order details */}
          <div className="rounded-xl border border-[rgba(0,0,0,0.12)] bg-[#f5f5f5] p-3 mb-4">
            <div className="flex justify-between mb-1">
              <p className="text-[#212121]" style={{ fontSize: 13, fontWeight: 700 }}>Details</p>
              <p className="text-[#212121]" style={{ fontSize: 13, fontWeight: 700 }}>Price</p>
            </div>
            <div className="flex justify-between">
              <div className="flex-1 pr-3">
                <p className="text-[#424242] line-clamp-2" style={{ fontSize: 13 }}>
                  {data.title || "Your listing"}
                </p>
                <p className="text-[#757575]" style={{ fontSize: 12 }}>
                  Duration: {dur.label}
                </p>
              </div>
              <p className="text-[#212121]" style={{ fontSize: 13, fontWeight: 700 }}>
                ${dur.price.toFixed(2)}
              </p>
            </div>
            <div className="mt-2 flex justify-between border-t border-[rgba(0,0,0,0.08)] pt-2">
              <p className="text-[#424242]" style={{ fontSize: 13 }}>Total:</p>
              <p className="text-[#212121]" style={{ fontSize: 14, fontWeight: 800 }}>
                ${dur.price.toFixed(2)}
              </p>
            </div>
          </div>

          {/* Listing preview card */}
          {coverPhoto && (
            <div className="rounded-xl border border-[rgba(0,0,0,0.12)] overflow-hidden mb-4">
              <div className="h-32 overflow-hidden">
                <img src={coverPhoto} alt="Listing" className="h-full w-full object-cover" />
              </div>
              <div className="px-3 py-2">
                <p className="text-[#212121] line-clamp-2" style={{ fontSize: 13, fontWeight: 700 }}>
                  {data.title || "Your listing"}
                </p>
                <div className="flex items-center gap-1 mt-1 text-[#757575]">
                  <MapPin size={11} />
                  <span style={{ fontSize: 11 }}>{data.location || "Austin Metro Area"}</span>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-2">
            <PrimaryButton label="Create New Listing" onClick={onCreateNew} />
            <SecondaryButton label="Manage Your Listings" onClick={onManage} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Listing summary card ─────────────────────────────────────────────────────

function ListingSummaryCard() {
  const { data } = useCreateListingForm();
  const cond = CONDITIONS.find(c => c.value === data.condition);
  const coverPhoto = data.photos[0];

  return (
    <div className="mx-5 mt-5 rounded-xl border border-[rgba(0,0,0,0.12)] bg-white overflow-hidden shadow-sm">
      {coverPhoto && (
        <div className="h-36 overflow-hidden bg-zinc-100">
          <img src={coverPhoto} alt="Cover" className="h-full w-full object-cover" />
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <p className="flex-1 text-[#212121]" style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.4 }}>
            {data.title || "Untitled listing"}
          </p>
          <p style={{ fontSize: 18, fontWeight: 800, color: "#212121", flexShrink: 0 }}>
            {data.price ? `$${data.price}` : "—"}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {data.category && (
            <span className="rounded-full bg-[#f5f5f5] px-2.5 py-0.5 text-[#757575]" style={{ fontSize: 11 }}>
              {data.subcategory || data.category}
            </span>
          )}
          {cond && (
            <span className="rounded-full bg-[#f5f5f5] px-2.5 py-0.5 text-[#757575]" style={{ fontSize: 11 }}>
              {cond.label}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-[#757575]">
          <MapPin size={12} />
          <span style={{ fontSize: 12 }}>{data.location || "Austin Metro Area"}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Order summary table ──────────────────────────────────────────────────────

function OrderSummaryTable() {
  const { data } = useCreateListingForm();
  const dur = LISTING_DURATIONS.find(d => d.value === data.listingDuration) ?? LISTING_DURATIONS[0];

  return (
    <div className="rounded-xl border border-[rgba(0,0,0,0.12)] bg-[#f5f5f5] p-4">
      <div className="flex justify-between mb-1">
        <p className="text-[#212121]" style={{ fontSize: 14, fontWeight: 700 }}>Details</p>
        <p className="text-[#212121]" style={{ fontSize: 14, fontWeight: 700 }}>Price</p>
      </div>
      <div className="flex justify-between mb-1">
        <div className="flex-1 pr-3">
          <p className="text-[#424242] line-clamp-2" style={{ fontSize: 14, lineHeight: 1.43 }}>
            {data.title || "Your listing"}
          </p>
          <p className="text-[#757575]" style={{ fontSize: 13, lineHeight: 1.43 }}>
            Duration: {dur.label}
          </p>
        </div>
        <p className="text-[#212121]" style={{ fontSize: 14, fontWeight: 700 }}>
          ${dur.price.toFixed(2)}
        </p>
      </div>
      <div className="mt-2 flex justify-between border-t border-[rgba(0,0,0,0.08)] pt-2">
        <p className="text-[#424242]" style={{ fontSize: 14 }}>Total:</p>
        <p className="text-[#212121]" style={{ fontSize: 16, fontWeight: 800 }}>
          ${dur.price.toFixed(2)}
        </p>
      </div>
    </div>
  );
}

// ─── Payment section ──────────────────────────────────────────────────────────

function PaymentSection() {
  const { data, update } = useCreateListingForm();

  const formatCardNumber = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
  };

  const formatExpiry = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    if (digits.length > 2) return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
    return digits;
  };

  return (
    <div className="flex flex-col gap-4">
      <FloatingInput
        label="Card Number"
        value={data.cardNumber}
        onChange={v => update({ cardNumber: formatCardNumber(v) })}
        placeholder="1234 5678 9012 3456"
        inputMode="numeric"
        autoComplete="cc-number"
      />
      <div className="grid grid-cols-2 gap-3">
        <FloatingInput
          label="MM / YY"
          value={data.cardExpiry}
          onChange={v => update({ cardExpiry: formatExpiry(v) })}
          placeholder="MM / YY"
          inputMode="numeric"
          autoComplete="cc-exp"
        />
        <FloatingInput
          label="CVC"
          value={data.cardCvc}
          onChange={v => update({ cardCvc: v.replace(/\D/g, "").slice(0, 4) })}
          placeholder="•••"
          type="password"
          inputMode="numeric"
          autoComplete="cc-csc"
        />
      </div>
      <FloatingInput
        label="Zip Code"
        value={data.zipCode}
        onChange={v => update({ zipCode: v.replace(/\D/g, "").slice(0, 10) })}
        placeholder="78701"
        inputMode="numeric"
        autoComplete="postal-code"
      />

      {/* Save payment method checkbox row */}
      <div className="flex items-center justify-between gap-4">
        <p className="text-[#424242]" style={{ fontSize: 14, fontWeight: 600 }}>
          Save this payment method
        </p>
        <button
          role="switch"
          aria-checked={data.savePayment}
          aria-label="Save payment method"
          onClick={() => update({ savePayment: !data.savePayment })}
          className={`relative flex-shrink-0 rounded-sm border-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#212121] ${
            data.savePayment ? "border-[#212121] bg-[#212121]" : "border-[#212121] bg-white"
          }`}
          style={{ width: 16, height: 16 }}
        >
          {data.savePayment && (
            <svg
              className="absolute inset-0 m-auto"
              width="10"
              height="8"
              viewBox="0 0 10 8"
              fill="none"
            >
              <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export function OrderStep() {
  const navigate = useNavigate();
  const { data, update } = useCreateListingForm();
  const [showConfirmation, setShowConfirmation] = useState(false);

  const durationOptions = LISTING_DURATIONS.map(d => ({
    value: d.value,
    label: `${d.label} ($${d.price.toFixed(2)})${d.popular ? " — Most Popular" : ""}`,
  }));

  const handleAuthorizePayment = () => {
    // TODO: Submit to backend
    setShowConfirmation(true);
  };

  const handleCreateNew = () => {
    setShowConfirmation(false);
    navigate("/start");
  };

  const handleManage = () => {
    setShowConfirmation(false);
    navigate("/home");
  };

  return (
    <ScreenWrapper>
      <StepHeader step={4} totalSteps={4} onBack={() => navigate("/full-details")} />

      {/* White scrollable content */}
      <div className="flex-1 overflow-y-auto bg-white">

        {/* Listing summary card */}
        <ListingSummaryCard />

        <SectionDivider />

        {/* ── Order Summary ────────────────────────────────────────────────── */}
        <section className="px-5 py-5" aria-label="Order summary">
          <h2 className="mb-4 text-[#212121]" style={{ fontSize: 24, fontWeight: 700 }}>
            Order Summary
          </h2>
          <OrderSummaryTable />
        </section>

        <SectionDivider />

        {/* ── Duration ─────────────────────────────────────────────────────── */}
        <section className="px-5 py-5" aria-label="Listing duration">
          <h2 className="mb-4 text-[#212121]" style={{ fontSize: 18, fontWeight: 700 }}>
            Duration
          </h2>
          <FloatingSelect
            label="Duration"
            value={data.listingDuration}
            onChange={v => update({ listingDuration: v })}
            options={durationOptions}
          />
          <p className="mt-2 text-[#757575]" style={{ fontSize: 12, lineHeight: 1.5 }}>
            Save 33% by selecting the 30-day listing.
          </p>
        </section>

        <SectionDivider />

        {/* ── Payment ──────────────────────────────────────────────────────── */}
        <section className="px-5 py-5" aria-label="Payment">
          <h2 className="mb-1 text-[#212121]" style={{ fontSize: 18, fontWeight: 700 }}>
            Payment
          </h2>
          <p className="mb-4 text-[#212121]" style={{ fontSize: 16, fontWeight: 700 }}>
            Select payment method
          </p>
          <PaymentSection />
        </section>

        <SectionDivider />

        {/* ── Location ─────────────────────────────────────────────────────── */}
        <section className="px-5 py-5" aria-label="Location">
          <h2 className="mb-2 text-[#212121]" style={{ fontSize: 18, fontWeight: 700 }}>
            Location
          </h2>
          <p className="mb-3 text-[#424242]" style={{ fontSize: 14, lineHeight: 1.5 }}>
            You agree to meet your buyer at this location.
          </p>
          <div className="flex items-start gap-2 rounded-xl border border-[rgba(0,0,0,0.23)] bg-white px-3.5 py-3">
            <MapPin size={18} className="flex-shrink-0 text-[#757575] mt-0.5" />
            <div>
              <p className="text-[#757575]" style={{ fontSize: 12 }}>Address</p>
              <p className="text-[#424242]" style={{ fontSize: 12, fontWeight: 700 }}>
                {data.location || "Austin Metro Area"}
              </p>
            </div>
          </div>
          <label className="mt-3 flex items-center gap-2 cursor-pointer">
            <button
              role="switch"
              aria-checked={data.showAddress}
              aria-label="Show address in listing"
              onClick={() => update({ showAddress: !data.showAddress })}
              className={`relative flex-shrink-0 rounded-sm border-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#212121] ${
                data.showAddress ? "border-[#212121] bg-[#212121]" : "border-[#212121] bg-white"
              }`}
              style={{ width: 14, height: 14 }}
            >
              {data.showAddress && (
                <svg className="absolute inset-0 m-auto" width="9" height="7" viewBox="0 0 9 7" fill="none">
                  <path d="M1 3.5L3 5.5L8 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
            <span className="text-[#424242]" style={{ fontSize: 14 }}>
              Show address in your listing
            </span>
          </label>
        </section>

        {/* ── Legal ────────────────────────────────────────────────────────── */}
        <div className="px-5 pb-6">
          <p className="text-[#757575]" style={{ fontSize: 12, lineHeight: 1.6 }}>
            Clicking &ldquo;Authorize Payment&rdquo; below authorizes Listyo to charge your
            card for the total shown. Listyo is not responsible for any misrepresented
            listings or disputes with buyers. All sales are final.{" "}
            <span className="cursor-pointer underline text-[#424242]">See Terms of Use.</span>
          </p>
        </div>

      </div>

      {/* Sticky footer */}
      <StickyFooter>
        <PrimaryButton label="Authorize Payment" onClick={handleAuthorizePayment} />
      </StickyFooter>

      {/* Confirmation modal */}
      {showConfirmation && (
        <ConfirmationModal onCreateNew={handleCreateNew} onManage={handleManage} />
      )}
    </ScreenWrapper>
  );
}
