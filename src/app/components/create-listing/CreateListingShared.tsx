/**
 * CreateListingShared.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Shared sub-components for the Create Listing flow, styled to match
 * Figma file EofnBGieTwRj9U08mTzXvR.
 *
 * Design tokens (from Figma):
 *   --grey/900: #212121  (headings)
 *   --grey/800: #424242  (body text)
 *   --grey/600: #757575  (secondary/placeholder)
 *   --primary/main: #000  (button bg)
 *   --borderRadius: 12px
 *   Input height: 56px
 *   Button height: 48px
 */

import { useState, useId } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, ChevronDown, MapPin } from "lucide-react";
import { CONDITIONS } from "./useCreateListingForm";

// ─── FloatingInput ────────────────────────────────────────────────────────────
// MUI outlined-style: 56px height, floating label cuts into border at top

interface FloatingInputProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  prefix?: string;
  maxLength?: number;
  showCount?: boolean;
  error?: string;
  inputMode?: React.InputHTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
}

export function FloatingInput({
  label,
  value,
  onChange,
  placeholder = "",
  type = "text",
  prefix,
  maxLength,
  showCount = false,
  error,
  inputMode,
  autoComplete,
}: FloatingInputProps) {
  const [focused, setFocused] = useState(false);
  const floated = focused || value.length > 0 || !!prefix;
  const id = useId();

  return (
    <div>
      <div className="relative" style={{ height: 56 }}>
        <div
          className={`flex items-center rounded-xl border bg-white h-full transition-colors ${
            error
              ? "border-red-500"
              : focused
              ? "border-[#212121] border-2"
              : "border-[rgba(0,0,0,0.23)]"
          }`}
        >
          {prefix && (
            <span className="pl-3 text-[#212121]" style={{ fontSize: 16 }}>
              {prefix}
            </span>
          )}
          <input
            id={id}
            type={type}
            value={value}
            onChange={e => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={floated ? placeholder : ""}
            maxLength={maxLength}
            inputMode={inputMode}
            autoComplete={autoComplete}
            aria-describedby={error ? `${id}-error` : undefined}
            aria-invalid={!!error}
            className="w-full bg-transparent text-[#212121] focus:outline-none"
            style={{
              fontSize: 16,
              paddingTop: floated ? 18 : 16,
              paddingBottom: floated ? 4 : 16,
              paddingLeft: prefix ? 6 : 14,
              paddingRight: 14,
            }}
          />
        </div>
        {/* Floating label — cuts into top border when floated */}
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-3 bg-white px-1 transition-all duration-150 ${
            error ? "text-red-500" : focused ? "text-[#212121]" : "text-[rgba(0,0,0,0.6)]"
          }`}
          style={
            floated
              ? { fontSize: 12, top: -8, letterSpacing: "0.15px" }
              : { fontSize: 16, top: 16, letterSpacing: "0.15px" }
          }
        >
          {label}
        </label>
      </div>
      <div className="flex justify-between items-center mt-1 px-0.5">
        {error ? (
          <p id={`${id}-error`} className="text-red-500" style={{ fontSize: 12 }} role="alert">
            {error}
          </p>
        ) : (
          <span />
        )}
        {showCount && maxLength && (
          <p className="text-[#757575]" style={{ fontSize: 12 }}>
            {value.length}/{maxLength}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── FloatingTextarea ─────────────────────────────────────────────────────────

interface FloatingTextareaProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
  error?: string;
}

export function FloatingTextarea({
  label,
  value,
  onChange,
  placeholder = "",
  maxLength,
  rows = 5,
  error,
}: FloatingTextareaProps) {
  const [focused, setFocused] = useState(false);
  const floated = focused || value.length > 0;
  const id = useId();

  return (
    <div>
      <div className="relative">
        <textarea
          id={id}
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={floated ? placeholder : ""}
          maxLength={maxLength}
          rows={rows}
          aria-invalid={!!error}
          className={`w-full rounded-xl border bg-white px-3.5 pb-3 pt-5 text-[#212121] placeholder:text-[rgba(0,0,0,0.38)] focus:outline-none resize-none transition-colors ${
            error
              ? "border-red-500"
              : focused
              ? "border-[#212121] border-2"
              : "border-[rgba(0,0,0,0.23)]"
          }`}
          style={{ fontSize: 16, lineHeight: 1.5, letterSpacing: "0.15px" }}
        />
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-3 bg-white px-1 transition-all duration-150 ${
            error ? "text-red-500" : focused ? "text-[#212121]" : "text-[rgba(0,0,0,0.6)]"
          }`}
          style={
            floated
              ? { fontSize: 12, top: -8, letterSpacing: "0.15px" }
              : { fontSize: 16, top: 16, letterSpacing: "0.15px" }
          }
        >
          {label}
        </label>
      </div>
      <div className="flex justify-between items-center mt-1 px-0.5">
        {error ? (
          <p className="text-red-500" style={{ fontSize: 12 }} role="alert">
            {error}
          </p>
        ) : (
          <span />
        )}
        {maxLength && (
          <p className="text-[#757575]" style={{ fontSize: 12 }}>
            {value.length}/{maxLength}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── FloatingSelect ───────────────────────────────────────────────────────────
// 56px height, MUI outlined style with floating label

interface FloatingSelectProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[] | { value: string; label: string }[];
  error?: string;
  placeholder?: string;
}

export function FloatingSelect({
  label,
  value,
  onChange,
  options,
  error,
  placeholder = "Select…",
}: FloatingSelectProps) {
  const [focused, setFocused] = useState(false);
  const floated = value.length > 0;
  const id = useId();

  const normalised = options.map(o =>
    typeof o === "string" ? { value: o, label: o } : o
  );

  return (
    <div>
      <div className="relative" style={{ height: 56 }}>
        <div
          className={`rounded-xl border bg-white h-full transition-colors ${
            error
              ? "border-red-500"
              : focused
              ? "border-[#212121] border-2"
              : "border-[rgba(0,0,0,0.23)]"
          }`}
        >
          <select
            id={id}
            value={value}
            onChange={e => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            aria-invalid={!!error}
            className="w-full h-full appearance-none bg-transparent pr-9 text-[#212121] focus:outline-none cursor-pointer"
            style={{
              fontSize: 16,
              paddingTop: floated ? 18 : 16,
              paddingBottom: floated ? 4 : 16,
              paddingLeft: 14,
              letterSpacing: "0.15px",
            }}
          >
            {!value && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {normalised.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        {/* Floating label */}
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-3 bg-white px-1 transition-all duration-150 ${
            error ? "text-red-500" : focused ? "text-[#212121]" : "text-[rgba(0,0,0,0.6)]"
          }`}
          style={
            floated
              ? { fontSize: 12, top: -8, letterSpacing: "0.15px" }
              : { fontSize: 16, top: 16, letterSpacing: "0.15px" }
          }
        >
          {label}
        </label>
        <ChevronDown
          size={20}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[rgba(0,0,0,0.54)]"
        />
      </div>
      {error && (
        <p className="mt-1 text-red-500" style={{ fontSize: 12 }} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Toggle ───────────────────────────────────────────────────────────────────

interface ToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
}

export function Toggle({ checked, onChange, label }: ToggleProps) {
  const id = useId();
  return (
    <button
      id={id}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative flex-shrink-0 rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#212121] focus-visible:ring-offset-2 ${
        checked ? "bg-[#212121]" : "bg-[rgba(0,0,0,0.23)]"
      }`}
      style={{ width: 48, height: 26 }}
    >
      <span
        className="absolute top-1 rounded-full bg-white shadow transition-transform duration-200"
        style={{
          width: 18,
          height: 18,
          left: 4,
          transform: checked ? "translateX(22px)" : "translateX(0)",
        }}
      />
    </button>
  );
}

// ─── ConditionPicker ──────────────────────────────────────────────────────────
// 100px tall outlined box (matches Figma 1:4352) showing condition + description

interface ConditionPickerProps {
  value: string;
  onChange: (v: string) => void;
  error?: string;
}

export function ConditionPicker({ value, onChange, error }: ConditionPickerProps) {
  const [open, setOpen] = useState(false);
  const selected = CONDITIONS.find(c => c.value === value);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`relative w-full rounded-xl border bg-white text-left transition-colors ${
          error ? "border-red-500" : "border-[rgba(0,0,0,0.23)] hover:border-[#212121]"
        }`}
        style={{ minHeight: 100 }}
      >
        {/* Floating label */}
        <span
          className={`absolute left-3 bg-white px-1 ${error ? "text-red-500" : "text-[rgba(0,0,0,0.6)]"}`}
          style={{ fontSize: 12, top: -8, letterSpacing: "0.15px" }}
        >
          Item Condition
        </span>
        <div className="px-3.5 py-4">
          {selected ? (
            <>
              <p className="text-[#212121]" style={{ fontSize: 16, lineHeight: 1.43 }}>
                {selected.label}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[#757575]" style={{ fontSize: 14, lineHeight: 1.5 }}>
                {selected.desc}
              </p>
            </>
          ) : (
            <p className="text-[rgba(0,0,0,0.38)]" style={{ fontSize: 16 }}>
              Select a condition…
            </p>
          )}
        </div>
        <ChevronDown
          size={20}
          className={`absolute right-3.5 top-1/2 -translate-y-1/2 text-[rgba(0,0,0,0.54)] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Item condition"
          className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-[rgba(0,0,0,0.12)] bg-white shadow-xl"
        >
          {CONDITIONS.map(cond => (
            <button
              key={cond.value}
              role="option"
              aria-selected={cond.value === value}
              type="button"
              onClick={() => {
                onChange(cond.value);
                setOpen(false);
              }}
              className={`w-full border-b border-[rgba(0,0,0,0.08)] px-4 py-3 text-left last:border-0 transition-colors hover:bg-zinc-50 ${
                cond.value === value ? "bg-zinc-50" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-[#212121]" style={{ fontSize: 14, fontWeight: 600 }}>
                  {cond.label}
                </p>
                {cond.value === value && (
                  <div className="h-2 w-2 rounded-full bg-[#212121]" />
                )}
              </div>
              <p className="mt-0.5 text-[#757575]" style={{ fontSize: 12 }}>
                {cond.desc}
              </p>
            </button>
          ))}
        </div>
      )}

      {error && (
        <p className="mt-1 text-red-500" style={{ fontSize: 12 }} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// ─── StepHeader ───────────────────────────────────────────────────────────────
// Black header matching Figma: LISTYO! logo + location + back button + step indicator

interface StepHeaderProps {
  title?: string;
  step: number;
  totalSteps: number;
  onBack?: () => void;
}

export function StepHeader({ step, totalSteps, onBack }: StepHeaderProps) {
  return (
    <div
      className="lg:hidden flex-shrink-0 bg-black"
      aria-label={`Create listing step ${step} of ${totalSteps}`}
    >
      {/* Row 1: back button + LISTYO! + step pips */}
      <div className="flex items-center gap-2 px-4 pt-4 pb-1">
        {onBack ? (
          <button
            onClick={onBack}
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            aria-label="Go back"
          >
            <ArrowLeft size={20} className="text-white" />
          </button>
        ) : (
          <div className="w-8 flex-shrink-0" />
        )}

        <span
          className="text-white"
          style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-0.5px" }}
        >
          LISTYO!
        </span>

        <div className="flex-1" />

        {/* Step pips */}
        <div className="flex items-center gap-1" aria-hidden="true">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className="rounded-full transition-all duration-300"
              style={{
                width: i < step ? 18 : 6,
                height: 6,
                background: i < step ? "white" : "rgba(255,255,255,0.3)",
              }}
            />
          ))}
        </div>
      </div>

      {/* Row 2: location */}
      <div className="flex items-center gap-1.5 px-4 pb-3">
        <MapPin size={13} className="text-[rgba(255,255,255,0.6)] flex-shrink-0" />
        <span className="text-[rgba(255,255,255,0.7)]" style={{ fontSize: 13, letterSpacing: "0.17px" }}>
          Austin Metro Area
        </span>
      </div>
    </div>
  );
}

// ─── ScreenWrapper ────────────────────────────────────────────────────────────

interface ScreenWrapperProps {
  children: ReactNode;
}

export function ScreenWrapper({ children }: ScreenWrapperProps) {
  return (
    <div className="h-full flex flex-col bg-black lg:bg-white">
      <div className="flex flex-col w-full h-full">
        {children}
      </div>
    </div>
  );
}

// ─── StickyFooter ─────────────────────────────────────────────────────────────

export function StickyFooter({ children }: { children: ReactNode }) {
  return (
    <div className="flex-shrink-0 bg-white border-t border-[rgba(0,0,0,0.08)] px-4 py-4">
      {children}
    </div>
  );
}

// ─── PrimaryButton ────────────────────────────────────────────────────────────
// Black button matching Figma --primary/main: black

interface PrimaryButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
}

export function PrimaryButton({
  label,
  onClick,
  disabled = false,
  type = "button",
}: PrimaryButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-xl font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-900 disabled:cursor-not-allowed"
      style={{
        height: 48,
        fontSize: 15,
        letterSpacing: "0.46px",
        background: disabled ? "rgba(0,0,0,0.12)" : "#000",
        color: disabled ? "rgba(0,0,0,0.38)" : "white",
      }}
      aria-disabled={disabled}
    >
      {label}
    </button>
  );
}

// ─── SecondaryButton ──────────────────────────────────────────────────────────

interface SecondaryButtonProps {
  label: string;
  onClick: () => void;
}

export function SecondaryButton({ label, onClick }: SecondaryButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-xl border border-[rgba(0,0,0,0.23)] bg-white text-[#424242] font-medium transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
      style={{ height: 44, fontSize: 14 }}
    >
      {label}
    </button>
  );
}

// ─── FieldError ───────────────────────────────────────────────────────────────

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1 text-red-500" style={{ fontSize: 12 }} role="alert">
      {message}
    </p>
  );
}

// ─── SectionDivider ───────────────────────────────────────────────────────────

export function SectionDivider() {
  return <div className="h-2 bg-[#f5f5f5]" aria-hidden="true" />;
}
