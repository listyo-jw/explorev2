import React from "react";

interface ListingPriceProps {
  price: number;
  originalPrice?: number;
  className?: string;
  /** compact=true scales down font sizes for grid / tight layouts */
  compact?: boolean;
}

export function ListingPrice({ price, originalPrice, className, compact }: ListingPriceProps) {
  const hasDiscount = originalPrice != null && originalPrice > price;

  return (
    <div
      className={`flex items-center gap-1.5 ${className ?? ""}`}
      style={{ fontFamily: "var(--font-family-base)" }}
    >
      <span
        style={{
          fontSize:   compact ? "var(--text-body2)" : "var(--text-body1)",
          fontWeight: 700,
          color:      hasDiscount ? "var(--destructive)" : "#090",
          fontFamily: "var(--font-family-base)",
          letterSpacing: "-0.01em",
        }}
      >
        ${price.toLocaleString()}
      </span>
      {hasDiscount && (
        <span
          className="text-zinc-400 line-through"
          style={{
            fontSize:   compact ? "var(--text-body3)" : "var(--text-body2)",
            fontFamily: "var(--font-family-base)",
            fontWeight: "var(--font-weight-normal)" as React.CSSProperties["fontWeight"],
          }}
        >
          ${originalPrice!.toLocaleString()}
        </span>
      )}
    </div>
  );
}