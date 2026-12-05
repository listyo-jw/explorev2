import React from "react";

interface ListingDiscountBadgeProps {
  /** The current (sale) price */
  currentPrice: number;
  /** The original price before discount */
  originalPrice?: number;
  className?: string;
  style?: React.CSSProperties;
  /** compact=true for smaller contexts like grid cards */
  compact?: boolean;
}

export function ListingDiscountBadge({
  currentPrice,
  originalPrice,
  className = "",
  style,
  compact,
}: ListingDiscountBadgeProps) {
  if (originalPrice == null || originalPrice <= currentPrice) return null;

  const percentOff = Math.round(((originalPrice - currentPrice) / originalPrice) * 100);

  return (
    <div
      className={`inline-flex items-center gap-0.5 ${className}`}
      style={{
        background:   "var(--destructive)",
        color:        "var(--destructive-foreground)",
        fontSize:     compact ? "var(--text-overline)" : "var(--text-body3)",
        fontWeight:   700,
        fontFamily:   "var(--font-family-base)",
        letterSpacing: "0.03em",
        padding:      compact ? "1px 5px" : "2px 6px",
        borderRadius: "calc(var(--radius) - 4px)",
        lineHeight:   1.4,
        ...style,
      }}
    >
      {percentOff}% OFF
    </div>
  );
}