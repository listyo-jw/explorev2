import { useState } from "react";
import { Bell, Zap, MessageCircle, Heart, DollarSign, Tag, Check } from "lucide-react";

const UPCOMING_FEATURES = [
  { icon: DollarSign, label: "Sale alerts",       desc: "Instant pings when your item sells" },
  { icon: MessageCircle, label: "Message alerts", desc: "Know the moment someone DMsyou"    },
  { icon: Heart,      label: "Saves & likes",     desc: "See who saves your listings"        },
  { icon: Tag,        label: "Price drops",        desc: "Follow items and track price changes"},
  { icon: Zap,        label: "Live activity",      desc: "Real-time feed of your listing views"},
];

export function NotificationsView() {
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail]           = useState("");

  const handleSubscribe = () => {
    if (email.trim()) setSubscribed(true);
  };

  return (
    <div
      className="min-h-full overflow-y-auto bg-zinc-50 dark:bg-zinc-950"
      style={{ fontFamily: "var(--font-family-base)" }}
    >
      <div className="max-w-lg mx-auto px-4 py-12 flex flex-col items-center gap-10">

        {/* Hero */}
        <div className="flex flex-col items-center text-center gap-4">
          {/* Icon container */}
          <div
            className="relative flex items-center justify-center bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-sm"
            style={{ width: 80, height: 80, borderRadius: "var(--radius)" }}
          >
            <Bell size={36} className="text-zinc-900 dark:text-white" />
            {/* Animated ping */}
            <span className="absolute top-2 right-2 w-3 h-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
            </span>
          </div>

          {/* Badge */}
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
            style={{ fontSize: "var(--text-label)", borderRadius: "var(--radius)", letterSpacing: "0.06em", textTransform: "uppercase" }}
          >
            Coming Soon
          </span>

          <div className="space-y-2">
            <h1
              className="text-zinc-900 dark:text-white"
              style={{ fontSize: "var(--text-h6)", fontFamily: "var(--font-family-base)", fontWeight: 600 }}
            >
              Notifications
            </h1>
            <p
              className="text-zinc-500 dark:text-zinc-400 max-w-sm"
              style={{ fontSize: "var(--text-body2)", lineHeight: 1.6 }}
            >
              Stay on top of every sale, message, and interaction — all in one place.
              We're building a smart notification centre for your Listyo activity.
            </p>
          </div>
        </div>

        {/* Upcoming features */}
        <div
          className="w-full bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800"
          style={{ borderRadius: "var(--radius)" }}
        >
          {UPCOMING_FEATURES.map(({ icon: Icon, label, desc }) => (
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
            </div>
          ))}
        </div>

        {/* Notify-me form */}
        <div
          className="w-full bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5"
          style={{ borderRadius: "var(--radius)" }}
        >
          {subscribed ? (
            <div className="flex flex-col items-center gap-3 py-2 text-center">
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
                You're on the list!
              </p>
              <p
                className="text-zinc-400 dark:text-zinc-500"
                style={{ fontSize: "var(--text-body3)" }}
              >
                We'll email you the moment Notifications launches.
              </p>
            </div>
          ) : (
            <div style={{ display: "contents" }}>
              <p
                className="text-zinc-900 dark:text-white mb-1"
                style={{ fontSize: "var(--text-body2)", fontWeight: 500 }}
              >
                Get notified at launch
              </p>
              <p
                className="text-zinc-400 dark:text-zinc-500 mb-4"
                style={{ fontSize: "var(--text-body3)" }}
              >
                Be the first to know when notifications go live.
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSubscribe()}
                  placeholder="your@email.com"
                  className="flex-1 px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-600 outline-none transition-colors"
                  style={{ fontSize: "var(--text-body2)", borderRadius: "var(--radius)" }}
                />
                <button
                  onClick={handleSubscribe}
                  disabled={!email.trim()}
                  className="flex-shrink-0 px-4 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  style={{ fontSize: "var(--text-body2)", borderRadius: "var(--radius)", fontWeight: 500 }}
                >
                  Notify me
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom breathing room for mobile nav */}
        <div className="h-4" />
      </div>
    </div>
  );
}