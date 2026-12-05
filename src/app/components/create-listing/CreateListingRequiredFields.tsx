/**
 * CreateListingRequiredFields.tsx  —  Screen 2 of 4
 * ─────────────────────────────────────────────────────────────────────────────
 * Route: /required-fields
 *
 * Based on Figma node 1:4352 lower section (file EofnBGieTwRj9U08mTzXvR)
 *
 * Collects:
 *   • Price    — required, numeric
 *   • "Firm on price" toggle
 *   • Condition — required, outlined 100px picker with description
 *
 * (Brand / Model / Carrier were moved to Screen 1 — StartListing)
 *
 * Back → /start  |  Continue → /full-details
 */

import { useNavigate } from "react-router";
import { useCreateListingForm } from "./useCreateListingForm";
import {
  StepHeader,
  ScreenWrapper,
  StickyFooter,
  PrimaryButton,
  FloatingInput,
  Toggle,
  ConditionPicker,
  SectionDivider,
} from "./CreateListingShared";

// ─── Screen ───────────────────────────────────────────────────────────────────

export function CreateListingRequiredFields() {
  const navigate = useNavigate();
  const { data, errors, update, setErrors, clearErrors } = useCreateListingForm();

  const handleContinue = () => {
    const newErrors: typeof errors = {};
    if (!data.price.trim())  newErrors.price     = "Price is required.";
    if (!data.condition)     newErrors.condition = "Select a condition.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      document.getElementById("required-fields-content")?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    clearErrors();
    navigate("/full-details");
  };

  return (
    <ScreenWrapper>
      <StepHeader step={2} totalSteps={4} onBack={() => navigate("/start")} />

      {/* White scrollable content */}
      <div id="required-fields-content" className="flex-1 overflow-y-auto bg-white">

        {/* ── Price ───────────────────────────────────────────────────────── */}
        <section className="px-5 pt-6 pb-5" aria-label="Price">
          <h2 className="mb-4 text-[#212121]" style={{ fontSize: 18, fontWeight: 700 }}>
            Price
          </h2>
          <FloatingInput
            label="Price"
            value={data.price}
            onChange={v => {
              update({ price: v.replace(/[^0-9.]/g, "") });
              clearErrors();
            }}
            prefix="$"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            autoComplete="transaction-amount"
            error={errors.price}
          />

          <div className="mt-4 flex items-start justify-between gap-4">
            <div>
              <p className="text-[#212121]" style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.4 }}>
                Firm on price
              </p>
              <p className="text-[#757575]" style={{ fontSize: 13, lineHeight: 1.5 }}>
                Let buyers know you don&apos;t want to negotiate.
              </p>
            </div>
            <Toggle
              checked={data.firmOnPrice}
              onChange={v => update({ firmOnPrice: v })}
              label="Firm on price"
            />
          </div>
        </section>

        <SectionDivider />

        {/* ── Condition ───────────────────────────────────────────────────── */}
        <section className="px-5 py-5" aria-label="Item condition">
          <h2 className="mb-4 text-[#212121]" style={{ fontSize: 18, fontWeight: 700 }}>
            Condition
          </h2>
          <ConditionPicker
            value={data.condition}
            onChange={v => { update({ condition: v }); clearErrors(); }}
            error={errors.condition}
          />
          <div className="mt-2 flex items-center gap-1">
            <span className="text-[#757575]" style={{ fontSize: 12 }}>&#63;</span>
            <span
              className="cursor-pointer text-[#757575] underline"
              style={{ fontSize: 12 }}
            >
              See definitions
            </span>
          </div>
        </section>

        {/* ── Legal ────────────────────────────────────────────────────────── */}
        <div className="px-5 pb-6">
          <p className="text-[#757575]" style={{ fontSize: 12, lineHeight: 1.6 }}>
            By tapping Continue you accept the Listyo{" "}
            <span className="cursor-pointer underline text-[#424242]">Terms of Use</span>{" "}
            &amp;{" "}
            <span className="cursor-pointer underline text-[#424242]">Privacy Policy</span>{" "}
            and take responsibility for this listing.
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
