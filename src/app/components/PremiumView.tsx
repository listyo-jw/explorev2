import { useState } from "react";
import { Crown, Check, Zap, Star, Shield, Eye, TrendingUp, Gift } from "lucide-react";

const FEATURES = [
  { icon: Zap,        label: "Priority listing placement",   desc: "Your listings show at the top of search results"          },
  { icon: Eye,        label: "Advanced listing analytics",   desc: "Deep insights on views, saves, and conversion"            },
  { icon: Star,       label: "Featured seller badge",        desc: "Stand out with a verified premium badge on your profile"  },
  { icon: Shield,     label: "Buyer protection",             desc: "Guaranteed refunds and dispute resolution support"        },
  { icon: TrendingUp, label: "Boosted reach",                desc: "Your listings reach 3× more buyers automatically"        },
  { icon: Gift,       label: "Monthly listing credits",      desc: "10 free featured listing credits every billing cycle"    },
];

const PLANS = [
  {
    id: "monthly",
    label: "Monthly",
    price: "$9.99",
    period: "/mo",
    badge: null,
    highlight: false,
  },
  {
    id: "annual",
    label: "Annual",
    price: "$5.99",
    period: "/mo",
    badge: "50% OFF",
    highlight: true,
    annualTotal: "$71.88 / year",
  },
] as const;

export function PremiumView() {
  const [selected, setSelected]   = useState<"monthly" | "annual">("annual");
  const [requested, setRequested] = useState(false);

  return (
    <div
      className="min-h-full overflow-y-auto bg-zinc-50 dark:bg-zinc-950"
      style={{ fontFamily: "var(--font-family-base)" }}
    >
      <div className="max-w-lg mx-auto px-4 py-10 flex flex-col gap-8">

        {/* ── Hero ── */}
        <div className="flex flex-col items-center text-center gap-4">
          <div
            className="relative flex items-center justify-center bg-zinc-900 dark:bg-zinc-100 shadow-sm"
            style={{ width: 80, height: 80, borderRadius: "var(--radius)" }}
          >
            <Crown size={36} className="text-white dark:text-zinc-900" />
          </div>

          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
            style={{ fontSize: "var(--text-label)", borderRadius: "var(--radius)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}
          >
            Coming Soon
          </span>

          <div className="space-y-2">
            <h1
              className="text-zinc-900 dark:text-white"
              style={{ fontSize: "var(--text-h6)", fontFamily: "var(--font-family-base)", fontWeight: 700 }}
            >
              Listyo Premium
            </h1>
            <p
              className="text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto"
              style={{ fontSize: "var(--text-body2)", lineHeight: 1.6 }}
            >
              Supercharge your selling with priority placement, rich analytics,
              and exclusive seller perks. Early access coming soon.
            </p>
          </div>
        </div>

        {/* ── Plan toggle ── */}
        <div
          className="w-full bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-4"
          style={{ borderRadius: "var(--radius)" }}
        >
          <p
            className="text-zinc-500 dark:text-zinc-400 mb-3"
            style={{ fontSize: "var(--text-body3)", textTransform: "uppercase", letterSpacing: "0.07em", fontWeight: 600 }}
          >
            Choose a plan
          </p>
          <div className="flex gap-3">
            {PLANS.map(plan => (
              <button
                key={plan.id}
                onClick={() => setSelected(plan.id)}
                className={`relative flex-1 flex flex-col items-start p-4 border-2 transition-all ${
                  selected === plan.id
                    ? "border-zinc-900 dark:border-zinc-100 bg-zinc-50 dark:bg-zinc-800"
                    : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600"
                }`}
                style={{ borderRadius: "var(--radius)" }}
              >
                {plan.badge && (
                  <span
                    className="absolute -top-2.5 left-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-2 py-0.5"
                    style={{ fontSize: "9px", borderRadius: "4px", letterSpacing: "0.05em", fontWeight: 700 }}
                  >
                    {plan.badge}
                  </span>
                )}
                <p
                  className="text-zinc-500 dark:text-zinc-400 mb-1"
                  style={{ fontSize: "var(--text-body3)", fontWeight: 500 }}
                >
                  {plan.label}
                </p>
                <div className="flex items-baseline gap-0.5">
                  <span
                    className="text-zinc-900 dark:text-white"
                    style={{ fontSize: "24px", fontWeight: 700, lineHeight: 1 }}
                  >
                    {plan.price}
                  </span>
                  <span
                    className="text-zinc-400 dark:text-zinc-500"
                    style={{ fontSize: "var(--text-body3)" }}
                  >
                    {plan.period}
                  </span>
                </div>
                {"annualTotal" in plan && plan.annualTotal && (
                  <p
                    className="text-zinc-400 dark:text-zinc-500 mt-1"
                    style={{ fontSize: "10px" }}
                  >
                    {plan.annualTotal}
                  </p>
                )}
                {/* Selected indicator */}
                {selected === plan.id && (
                  <span
                    className="absolute top-3 right-3 flex items-center justify-center w-5 h-5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                    style={{ borderRadius: "50%" }}
                  >
                    <Check size={11} strokeWidth={3} />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Features ── */}
        <div
          className="w-full bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800"
          style={{ borderRadius: "var(--radius)" }}
        >
          <div className="px-5 py-3.5">
            <p
              className="text-zinc-500 dark:text-zinc-400"
              style={{ fontSize: "var(--text-body3)", textTransform: "uppercase", letterSpacing: "0.07em", fontWeight: 600 }}
            >
              What's included
            </p>
          </div>
          {FEATURES.map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex items-center gap-4 px-5 py-3.5">
              <div
                className="flex items-center justify-center flex-shrink-0 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                style={{ width: 36, height: 36, borderRadius: "var(--radius)" }}
              >
                <Icon size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className="text-zinc-900 dark:text-white"
                  style={{ fontSize: "var(--text-body2)", fontWeight: 500 }}
                >
                  {label}
                </p>
                <p
                  className="text-zinc-400 dark:text-zinc-500"
                  style={{ fontSize: "var(--text-body3)" }}
                >
                  {desc}
                </p>
              </div>
              <Check size={14} className="text-zinc-300 dark:text-zinc-600 flex-shrink-0" />
            </div>
          ))}
        </div>

        {/* ── CTA ── */}
        <div className="flex flex-col gap-3">
          {requested ? (
            <div
              className="flex flex-col items-center gap-2 py-5 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-center"
              style={{ borderRadius: "var(--radius)" }}
            >
              <div
                className="flex items-center justify-center bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
                style={{ width: 44, height: 44, borderRadius: "50%" }}
              >
                <Check size={22} />
              </div>
              <p
                className="text-zinc-900 dark:text-white"
                style={{ fontSize: "var(--text-body2)", fontWeight: 500 }}
              >
                You're on the early-access list!
              </p>
              <p
                className="text-zinc-400 dark:text-zinc-500"
                style={{ fontSize: "var(--text-body3)" }}
              >
                We'll reach out with an exclusive discount when we launch.
              </p>
            </div>
          ) : (
            <button
              onClick={() => setRequested(true)}
              className="w-full py-3.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors"
              style={{ borderRadius: "var(--radius)", fontSize: "var(--text-body2)", fontWeight: 600 }}
            >
              Request early access
            </button>
          )}
          <p
            className="text-center text-zinc-400 dark:text-zinc-500"
            style={{ fontSize: "var(--text-body3)" }}
          >
            No credit card required · Cancel any time
          </p>
        </div>

        {/* Bottom breathing room for mobile nav */}
        <div className="h-4" />
      </div>
    </div>
  );
}
