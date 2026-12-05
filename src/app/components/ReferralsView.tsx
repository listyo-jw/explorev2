import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Copy, Check, Users, Gift, Star, Crown, DollarSign, X, Mail,
  MessageSquare, Share2, QrCode, Clock, Award, Zap, Ticket,
  ChevronRight, Link2, Send, Bell, ExternalLink, ArrowRight,
  RotateCcw, Filter, Search, ChevronDown, Sparkles, BadgeCheck,
  TrendingUp, Flame, Plus, Trophy,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────
type Tab = "dashboard" | "rewards" | "redeem" | "history";
type InviteTab = "link" | "email" | "social" | "qr";

// ─── Mock data ────────────────────────────────────────────────────────────────
const REFERRAL_CODE = "JASON916";
const REFERRAL_URL  = `listyo.app/join?ref=${REFERRAL_CODE}`;

const STATS = { invited: 7, signedUp: 4, creditsEarned: 3, creditsAvailable: 2 };

const TIERS = [
  {
    id: 1, threshold: 1, label: "Starter",
    reward: "1 Free Listing Credit",
    icon: Ticket, color: "emerald",
    colorClass: { bg: "bg-emerald-50 dark:bg-emerald-950/30", icon: "text-emerald-600 dark:text-emerald-400", badge: "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300", bar: "bg-emerald-500", border: "border-emerald-200 dark:border-emerald-800" },
    description: "Kick off your rewards journey",
    status: "earned",
    earnedDate: "Jan 12, 2026",
  },
  {
    id: 2, threshold: 3, label: "Rising Star",
    reward: "Featured Listing Badge (7 days)",
    icon: Star, color: "blue",
    colorClass: { bg: "bg-blue-50 dark:bg-blue-950/30", icon: "text-blue-600 dark:text-blue-400", badge: "bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300", bar: "bg-blue-500", border: "border-blue-200 dark:border-blue-800" },
    description: "Your listing gets prime placement",
    status: "earned",
    earnedDate: "Feb 3, 2026",
  },
  {
    id: 3, threshold: 5, label: "VIP Seller",
    reward: "Exclusive VIP Seller Ribbon",
    icon: Crown, color: "violet",
    colorClass: { bg: "bg-violet-50 dark:bg-violet-950/30", icon: "text-violet-600 dark:text-violet-400", badge: "bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300", bar: "bg-violet-500", border: "border-violet-300 dark:border-violet-700" },
    description: "Stand out with an elite profile ribbon",
    status: "active",
    earnedDate: null,
  },
  {
    id: 4, threshold: 10, label: "Elite",
    reward: "$10 Premium Credit",
    icon: DollarSign, color: "amber",
    colorClass: { bg: "bg-amber-50 dark:bg-amber-950/30", icon: "text-amber-600 dark:text-amber-400", badge: "bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300", bar: "bg-amber-500", border: "border-amber-200 dark:border-amber-800" },
    description: "Real cash value toward any premium feature",
    status: "locked",
    earnedDate: null,
  },
  {
    id: 5, threshold: 15, label: "Legend",
    reward: "3 Bonus Listing Credits",
    icon: Award, color: "rose",
    colorClass: { bg: "bg-rose-50 dark:bg-rose-950/30", icon: "text-rose-600 dark:text-rose-400", badge: "bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300", bar: "bg-rose-500", border: "border-rose-200 dark:border-rose-800" },
    description: "Rewards that stack every 5 more referrals",
    status: "locked",
    earnedDate: null,
  },
];

const REFERRALS = [
  { id: 1, name: "Marcus T.",  avatar: "https://images.unsplash.com/photo-1760574750529-29cf8fc76ba7?w=80&h=80&fit=crop&crop=face", status: "signed_up",  date: "Feb 23, 2026",  reward: "+1 credit",  timeAgo: "2 days ago" },
  { id: 2, name: "Priya S.",   avatar: "https://images.unsplash.com/photo-1614436201459-156d322d38c6?w=80&h=80&fit=crop&crop=face", status: "signed_up",  date: "Feb 20, 2026",  reward: null,          timeAgo: "5 days ago" },
  { id: 3, name: "Riley M.",   avatar: "https://images.unsplash.com/photo-1708737749033-aa9b7bd00507?w=80&h=80&fit=crop&crop=face", status: "signed_up",  date: "Feb 17, 2026",  reward: null,          timeAgo: "1 week ago" },
  { id: 4, name: "Jordan K.",  avatar: "https://images.unsplash.com/flagged/photo-1580079942799-b27f909bc765?w=80&h=80&fit=crop&crop=face", status: "signed_up",  date: "Feb 12, 2026",  reward: null,          timeAgo: "2 weeks ago" },
  { id: 5, name: "Sam D.",     avatar: "https://images.unsplash.com/photo-1694299352873-0c29d862e87a?w=80&h=80&fit=crop&crop=face", status: "pending",    date: "Feb 4, 2026",   reward: null,          timeAgo: "3 weeks ago" },
  { id: 6, name: "Casey L.",   avatar: "https://images.unsplash.com/photo-1706025090996-63717544be2d?w=80&h=80&fit=crop&crop=face", status: "pending",    date: "Feb 2, 2026",   reward: null,          timeAgo: "3 weeks ago" },
  { id: 7, name: "Avery B.",   avatar: "https://images.unsplash.com/photo-1584999734482-0361aecad844?w=80&h=80&fit=crop&crop=face", status: "declined",   date: "Jan 25, 2026",  reward: null,          timeAgo: "1 month ago" },
];

const REDEEMABLE = [
  { id: "listing", label: "Free Listing Credit",     cost: 1, icon: Ticket,     description: "Post one listing at no charge", available: true  },
  { id: "boost",   label: "24-Hour Listing Boost",   cost: 1, icon: Zap,        description: "Push your listing to the top for a day", available: true  },
  { id: "badge",   label: "Featured Badge (3 days)", cost: 2, icon: Star,       description: "Highlight your listing for 3 days", available: true  },
  { id: "bundle",  label: "Pro Bundle (5 credits)",  cost: 5, icon: Gift,       description: "Best value — 5 premium listing posts", available: false },
];

// ─── Hooks ────────────────────────────────────────────────────────────────────
function useCountUp(target: number, duration = 900, delay = 200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => {
      const start = Date.now();
      const tick = setInterval(() => {
        const p = Math.min((Date.now() - start) / duration, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        setVal(Math.round(target * ease));
        if (p >= 1) clearInterval(tick);
      }, 16);
      return () => clearInterval(tick);
    }, delay);
    return () => clearTimeout(t);
  }, [target, duration, delay]);
  return val;
}

// ─── QR Code placeholder ──────────────────────────────────────────────────────
function QRCodeSVG() {
  const cells: boolean[][] = [
    [1,1,1,1,1,1,1,0,1,0,0,1,0,0,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1,0,0,1,1,0,1,0,1,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,0,1,0,1,1,0,0,1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1,0,0,0,1,0,1,0,1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1,0,1,1,0,1,1,0,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,0,1,0,0,0,0,1,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,0,1,0,1,0,1,0,1,1,1,1,1,1,1],
    [0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0],
    [1,0,1,1,0,1,1,1,0,0,1,1,0,1,1,0,1,1,0,1,0],
    [0,1,0,0,1,1,0,0,1,1,0,0,1,0,0,1,0,0,1,1,0],
    [1,1,0,1,0,0,1,0,0,1,1,0,1,1,0,0,1,0,0,1,1],
    [0,0,1,0,1,1,0,1,1,0,0,1,0,0,1,1,0,1,1,0,0],
    [1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1],
    [0,0,0,0,0,0,0,0,1,1,0,1,0,1,0,0,0,0,0,0,0],
    [1,1,1,1,1,1,1,0,0,0,1,1,1,0,1,0,1,1,0,1,1],
    [1,0,0,0,0,0,1,0,1,1,0,0,0,1,0,1,0,0,1,1,0],
    [1,0,1,1,1,0,1,0,0,1,1,0,1,0,1,0,1,0,0,1,1],
    [1,0,1,1,1,0,1,0,1,0,0,1,0,1,0,1,0,1,1,0,0],
    [1,0,1,1,1,0,1,0,0,1,0,0,1,0,1,1,0,1,0,0,1],
    [1,0,0,0,0,0,1,0,1,0,1,1,0,1,0,0,1,0,1,1,0],
    [1,1,1,1,1,1,1,0,0,1,1,0,1,0,1,0,0,1,1,0,1],
  ].map(r => r.map(v => !!v));
  const size = cells.length;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full" shapeRendering="crispEdges">
      {cells.map((row, r) =>
        row.map((filled, c) =>
          filled ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="currentColor" /> : null
        )
      )}
    </svg>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function StatCard({ value, label, sub, icon: Icon, colorClass, delay }: {
  value: number; label: string; sub: string;
  icon: React.ElementType; colorClass: string; delay: number;
}) {
  const count = useCountUp(value, 800, delay);
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${colorClass}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-zinc-900 dark:text-zinc-50" style={{ fontSize: "28px", fontWeight: 700, lineHeight: 1 }}>{count}</p>
        <p className="text-zinc-800 dark:text-zinc-200 mt-0.5" style={{ fontSize: "15px", fontWeight: 600 }}>{label}</p>
        <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "13px" }}>{sub}</p>
      </div>
    </div>
  );
}

function TierCard({ tier, referralCount, animate }: {
  tier: typeof TIERS[number]; referralCount: number; animate: boolean;
}) {
  const { colorClass } = tier;
  const Icon = tier.icon;
  const progress = Math.min(referralCount / tier.threshold, 1);
  const isEarned  = tier.status === "earned";
  const isActive  = tier.status === "active";
  const isLocked  = tier.status === "locked";
  const pct = animate ? Math.round(progress * 100) : 0;

  return (
    <div className={`relative rounded-lg border-2 p-5 transition-all duration-300 ${
      isActive  ? `${colorClass.border} ${colorClass.bg} shadow-lg`
      : isEarned ? "border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900"
      : "border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40 opacity-75"
    }`}>
      {isActive && (
        <div className={`absolute inset-0 rounded-lg ${colorClass.bg} opacity-30 animate-pulse pointer-events-none`} />
      )}

      <div className="relative flex items-start gap-4">
        <div className={`w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 ${
          isEarned ? colorClass.bg : isActive ? colorClass.bg : "bg-zinc-100 dark:bg-zinc-800"
        }`}>
          <Icon size={20} className={isEarned || isActive ? colorClass.icon : "text-zinc-400"} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: "15px", fontWeight: 600 }}>
              {tier.reward}
            </span>
            {isEarned && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${colorClass.badge}`} style={{ fontSize: "11px", fontWeight: 600 }}>
                <Check size={10} strokeWidth={3} /> Earned
              </span>
            )}
            {isActive && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${colorClass.badge}`} style={{ fontSize: "11px", fontWeight: 600 }}>
                <Flame size={10} /> In Progress
              </span>
            )}
            {isLocked && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500" style={{ fontSize: "11px", fontWeight: 600 }}>
                🔒 Locked
              </span>
            )}
          </div>
          <p className="text-zinc-500 dark:text-zinc-400 mt-0.5" style={{ fontSize: "13px" }}>{tier.description}</p>

          <div className="mt-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "12px" }}>
                {Math.min(referralCount, tier.threshold)}/{tier.threshold} referrals
              </span>
              {isEarned && tier.earnedDate && (
                <span className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "12px" }}>Unlocked {tier.earnedDate}</span>
              )}
              {isActive && (
                <span className={colorClass.icon} style={{ fontSize: "12px", fontWeight: 600 }}>
                  {tier.threshold - referralCount} more to go!
                </span>
              )}
            </div>
            <div className="h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ease-out ${isEarned ? colorClass.bar : isActive ? colorClass.bar : "bg-zinc-300 dark:bg-zinc-700"}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="absolute top-3 right-3">
        <span className="text-zinc-300 dark:text-zinc-700" style={{ fontSize: "11px", fontWeight: 700 }}>T{tier.id}</span>
      </div>
    </div>
  );
}

function ReferralRow({ r, showDivider }: { r: typeof REFERRALS[number]; showDivider: boolean }) {
  const isSignedUp = r.status === "signed_up";
  const isPending  = r.status === "pending";
  return (
    <div style={{ display: "contents" }}>
      <div className="flex items-center gap-3 py-3 px-1">
        <div className="relative flex-shrink-0">
          <img src={r.avatar} alt={r.name} className="w-10 h-10 rounded-full object-cover" />
          {isSignedUp && (
            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-zinc-900 flex items-center justify-center">
              <Check size={8} strokeWidth={3} className="text-white" />
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-zinc-800 dark:text-zinc-200" style={{ fontSize: "15px", fontWeight: 600 }}>{r.name}</p>
          <p className="text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5" style={{ fontSize: "13px" }}>
            <Clock size={11} />
            {r.timeAgo}
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          {isSignedUp ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400" style={{ fontSize: "12px", fontWeight: 600 }}>
              <BadgeCheck size={12} /> Signed up
            </span>
          ) : isPending ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400" style={{ fontSize: "12px", fontWeight: 600 }}>
              <Clock size={12} /> Pending
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500" style={{ fontSize: "12px", fontWeight: 600 }}>
              Declined
            </span>
          )}
          {r.reward && (
            <p className="text-emerald-600 dark:text-emerald-400 mt-0.5" style={{ fontSize: "11px", fontWeight: 600 }}>{r.reward}</p>
          )}
        </div>
      </div>
      {showDivider && <div className="h-px bg-zinc-100 dark:bg-zinc-800 mx-1" />}
    </div>
  );
}

// ─── Invite Modal ─────────────────────────────────────────────────────────────
function InviteModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab]           = useState<InviteTab>("link");
  const [copied, setCopied]     = useState(false);
  const [emailVal, setEmailVal] = useState("");
  const [emailSent, setEmailSent] = useState(false);

  const copy = () => {
    navigator.clipboard?.writeText(`https://${REFERRAL_URL}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sendEmail = () => {
    if (!emailVal.trim()) return;
    setEmailSent(true);
    setTimeout(() => { setEmailSent(false); setEmailVal(""); }, 2500);
  };

  const SOCIALS = [
    { label: "WhatsApp",   color: "bg-[#25D366] hover:bg-[#1da851] text-white", icon: "💬", url: `https://wa.me/?text=Join%20Listyo%20with%20my%20link!%20https://${REFERRAL_URL}` },
    { label: "X / Twitter",color: "bg-zinc-900 hover:bg-black text-white dark:bg-zinc-800 dark:hover:bg-zinc-700", icon: "𝕏", url: `https://twitter.com/intent/tweet?text=Check%20out%20Listyo!&url=https://${REFERRAL_URL}` },
    { label: "Facebook",   color: "bg-[#1877F2] hover:bg-[#1665d1] text-white", icon: "f",  url: `https://www.facebook.com/sharer/sharer.php?u=https://${REFERRAL_URL}` },
    { label: "SMS",        color: "bg-violet-600 hover:bg-violet-700 text-white", icon: "✉", url: `sms:?body=Join%20Listyo%20with%20my%20link!%20https://${REFERRAL_URL}` },
  ];

  const tabs: { id: InviteTab; label: string; icon: React.ElementType }[] = [
    { id: "link",   label: "Copy Link", icon: Link2       },
    { id: "email",  label: "Email",     icon: Mail        },
    { id: "social", label: "Social",    icon: Share2      },
    { id: "qr",     label: "QR Code",   icon: QrCode      },
  ];

  return (
    <AnimatePresence>
      {open && (
        <div style={{ display: "contents" }}>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-[420px] bg-white dark:bg-zinc-950 z-50 flex flex-col shadow-2xl border-l border-zinc-200 dark:border-zinc-800"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <h2 className="text-zinc-900 dark:text-zinc-50" style={{ fontSize: "20px", fontWeight: 700 }}>Invite Friends</h2>
                <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "13px" }}>Share Listyo and earn rewards</p>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex gap-1 mx-6 mt-4 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
              {tabs.map(t => {
                const TIcon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-lg transition-all ${tab === t.id ? "bg-white dark:bg-zinc-900 shadow-sm text-violet-600 dark:text-violet-400" : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"}`}
                  >
                    <TIcon size={16} />
                    <span style={{ fontSize: "11px", fontWeight: 600 }}>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {tab === "link" && (
                <div className="space-y-4">
                  <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "14px" }}>
                    Copy your unique referral link and share it anywhere.
                  </p>
                  <div className="flex items-center gap-2 p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-700">
                    <Link2 size={16} className="text-violet-500 flex-shrink-0" />
                    <span className="flex-1 text-zinc-700 dark:text-zinc-300 truncate" style={{ fontSize: "14px" }}>{REFERRAL_URL}</span>
                    <button
                      onClick={copy}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all flex-shrink-0 ${copied ? "bg-emerald-500 text-white" : "bg-violet-600 hover:bg-violet-700 text-white"}`}
                      style={{ fontSize: "13px", fontWeight: 600 }}
                    >
                      {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy</>}
                    </button>
                  </div>
                  <div className="p-4 bg-violet-50 dark:bg-violet-950/30 rounded-lg border border-violet-100 dark:border-violet-800">
                    <p className="text-violet-700 dark:text-violet-300" style={{ fontSize: "13px", fontWeight: 600 }}>💡 Pro tip</p>
                    <p className="text-violet-600 dark:text-violet-400 mt-1" style={{ fontSize: "13px" }}>Paste your link in your bio, stories, or DMs for maximum reach!</p>
                  </div>
                </div>
              )}

              {tab === "email" && (
                <div className="space-y-4">
                  <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "14px" }}>
                    Send a personal invite to a friend's email.
                  </p>
                  <div>
                    <label className="text-zinc-600 dark:text-zinc-400 mb-1.5 block" style={{ fontSize: "13px", fontWeight: 600 }}>Friend's email address</label>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        value={emailVal}
                        onChange={e => setEmailVal(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && sendEmail()}
                        placeholder="friend@example.com"
                        className="flex-1 px-4 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 outline-none focus:border-violet-400 dark:focus:border-violet-600 transition-colors"
                        style={{ fontSize: "14px" }}
                      />
                      <button
                        onClick={sendEmail}
                        className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg transition-all flex-shrink-0 ${emailSent ? "bg-emerald-500 text-white" : "bg-violet-600 hover:bg-violet-700 text-white"}`}
                        style={{ fontSize: "14px", fontWeight: 600 }}
                      >
                        {emailSent ? <><Check size={15} /> Sent!</> : <><Send size={15} /> Send</>}
                      </button>
                    </div>
                  </div>
                  <div className="p-4 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-700">
                    <p className="text-zinc-500 dark:text-zinc-400 mb-2" style={{ fontSize: "12px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Preview message</p>
                    <p className="text-zinc-700 dark:text-zinc-300" style={{ fontSize: "13px", lineHeight: 1.6 }}>
                      "Hey! I'm using Listyo to buy and sell locally. Use my link to sign up and we both get rewards: <span className="text-violet-600 dark:text-violet-400 font-medium">{REFERRAL_URL}</span>"
                    </p>
                  </div>
                </div>
              )}

              {tab === "social" && (
                <div className="space-y-4">
                  <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "14px" }}>
                    Share directly to your social networks.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {SOCIALS.map(s => (
                      <a
                        key={s.label}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-3 px-4 py-3.5 rounded-lg font-medium transition-all ${s.color}`}
                        style={{ fontSize: "14px" }}
                      >
                        <span style={{ fontSize: "18px", lineHeight: 1, fontFamily: "monospace" }}>{s.icon}</span>
                        {s.label}
                      </a>
                    ))}
                  </div>
                  <div className="p-4 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800">
                    <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "13px" }}>
                      🔗 Your personal code: <span className="text-violet-600 dark:text-violet-400 font-bold">{REFERRAL_CODE}</span>
                    </p>
                  </div>
                </div>
              )}

              {tab === "qr" && (
                <div className="space-y-4 flex flex-col items-center">
                  <p className="text-zinc-500 dark:text-zinc-400 text-center" style={{ fontSize: "14px" }}>
                    Let friends scan your QR code to instantly open your referral link.
                  </p>
                  <div className="p-5 bg-white dark:bg-zinc-900 rounded-lg border-2 border-zinc-100 dark:border-zinc-700 inline-block shadow-sm">
                    <div className="w-48 h-48 text-zinc-900 dark:text-zinc-100">
                      <QRCodeSVG />
                    </div>
                    <p className="text-center text-zinc-400 dark:text-zinc-500 mt-3" style={{ fontSize: "12px" }}>listyo.app/join?ref=<span className="font-bold text-violet-600 dark:text-violet-400">{REFERRAL_CODE}</span></p>
                  </div>
                  <button className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors" style={{ fontSize: "14px", fontWeight: 600 }}>
                    <ExternalLink size={15} /> Save QR Code
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ─── Notification toast ───────────────────────────────────────────────────────
function ReferralToast({ visible, onDismiss }: { visible: boolean; onDismiss: () => void }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.95 }}
          transition={{ type: "spring", damping: 22, stiffness: 320 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 bg-zinc-900 dark:bg-zinc-800 text-white rounded-lg shadow-2xl border border-zinc-700"
          style={{ maxWidth: 380 }}
        >
          <img
            src="https://images.unsplash.com/photo-1760574750529-29cf8fc76ba7?w=40&h=40&fit=crop&crop=face"
            alt="Marcus T."
            className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500 flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p style={{ fontSize: "14px", fontWeight: 600 }}>🎉 Marcus T. just joined!</p>
            <p className="text-zinc-400" style={{ fontSize: "13px" }}>You earned +1 listing credit</p>
          </div>
          <button onClick={onDismiss} className="text-zinc-400 hover:text-white transition-colors flex-shrink-0">
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Tab: Dashboard ───────────────────────────────────────────────────────────
function DashboardTab({ onOpenInvite, animProgress }: { onOpenInvite: () => void; animProgress: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(`https://${REFERRAL_URL}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentTier = TIERS.find(t => t.status === "active")!;
  const nextMilestone = currentTier.threshold;
  const progressPct = animProgress ? Math.round((STATS.signedUp / nextMilestone) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-lg bg-gradient-to-r from-violet-600 via-violet-600 to-indigo-600 p-6 md:p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-indigo-400/20 rounded-full translate-y-1/2 pointer-events-none" />

        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles size={16} className="text-violet-200" />
            <span className="text-violet-200" style={{ fontSize: "13px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>Your Referral Link</span>
          </div>
          <h1 className="text-white mt-1 mb-2" style={{ fontSize: "clamp(20px, 2.5vw, 26px)", fontWeight: 700 }}>
            Invite friends. Earn rewards.
          </h1>
          <p className="text-violet-200 mb-5" style={{ fontSize: "15px" }}>
            Get free listing credits, featured badges, and more every time a friend joins.
          </p>

          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-4 py-3 mb-4">
            <Link2 size={16} className="text-violet-200 flex-shrink-0" />
            <span className="flex-1 text-white truncate" style={{ fontSize: "14px", fontFamily: "monospace" }}>
              {REFERRAL_URL}
            </span>
            <button
              onClick={copy}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg flex-shrink-0 transition-all ${
                copied ? "bg-emerald-400 text-white" : "bg-white text-violet-700 hover:bg-violet-50"
              }`}
              style={{ fontSize: "13px", fontWeight: 700 }}
            >
              {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy</>}
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={onOpenInvite}
              className="flex items-center gap-2 px-5 py-2.5 bg-white text-violet-700 rounded-lg hover:bg-violet-50 transition-colors"
              style={{ fontSize: "14px", fontWeight: 700 }}
            >
              <Users size={16} /> Invite Friends
            </button>
            <button
              onClick={onOpenInvite}
              className="flex items-center gap-2 px-5 py-2.5 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition-colors"
              style={{ fontSize: "14px", fontWeight: 600 }}
            >
              <Share2 size={16} /> Share Now
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard value={STATS.invited}       label="Friends Invited"  sub="Total link clicks"      icon={Users}     colorClass="bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400" delay={100} />
        <StatCard value={STATS.signedUp}      label="Signed Up"        sub="Completed registration" icon={BadgeCheck} colorClass="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400" delay={250} />
        <StatCard value={STATS.creditsEarned} label="Credits Earned"   sub={`${STATS.creditsAvailable} available to spend`} icon={Ticket} colorClass="bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400" delay={400} />
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 p-5">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Flame size={18} className="text-violet-600 dark:text-violet-400" />
            <span className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: "16px", fontWeight: 700 }}>Next Milestone</span>
          </div>
          <span className="px-3 py-1 bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 rounded-full" style={{ fontSize: "12px", fontWeight: 600 }}>
            {STATS.signedUp}/{nextMilestone} referrals
          </span>
        </div>
        <div className="flex items-center gap-3 mb-3">
          <Crown size={20} className="text-violet-500 flex-shrink-0" />
          <div>
            <p className="text-zinc-800 dark:text-zinc-200" style={{ fontSize: "15px", fontWeight: 600 }}>VIP Seller Ribbon</p>
            <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "13px" }}>Just 1 more friend to unlock your elite profile ribbon</p>
          </div>
        </div>
        <div className="h-3 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-violet-600 dark:text-violet-400" style={{ fontSize: "12px", fontWeight: 600 }}>{progressPct}% there</span>
          <span className="text-zinc-400" style={{ fontSize: "12px" }}>1 away 🔥</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-3">
          <h2 className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: "17px", fontWeight: 700 }}>Reward Tiers</h2>
          {TIERS.map(tier => (
            <TierCard key={tier.id} tier={tier} referralCount={STATS.signedUp} animate={animProgress} />
          ))}
        </div>

        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 p-5">
            <h2 className="text-zinc-900 dark:text-zinc-100 mb-3" style={{ fontSize: "17px", fontWeight: 700 }}>Spread the Word</h2>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "WhatsApp",  color: "bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20", emoji: "💬" },
                { label: "X/Twitter", color: "bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700", emoji: "𝕏" },
                { label: "Facebook",  color: "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40", emoji: "f" },
                { label: "SMS",       color: "bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-900/40", emoji: "✉" },
              ].map(s => (
                <button key={s.label} onClick={onOpenInvite} className={`flex items-center gap-2 px-3 py-2.5 rounded-lg transition-colors ${s.color}`} style={{ fontSize: "13px", fontWeight: 600 }}>
                  <span style={{ fontSize: "16px", lineHeight: 1 }}>{s.emoji}</span> {s.label}
                </button>
              ))}
            </div>
            <button onClick={onOpenInvite} className="w-full mt-3 flex items-center justify-center gap-2 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors" style={{ fontSize: "14px", fontWeight: 600 }}>
              <Mail size={15} /> Invite via Email
            </button>
            <button onClick={onOpenInvite} className="w-full mt-2 flex items-center justify-center gap-2 py-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800" style={{ fontSize: "13px" }}>
              <QrCode size={14} /> Show QR Code
            </button>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 p-5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: "17px", fontWeight: 700 }}>Recent Activity</h2>
              <span className="w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center" style={{ fontSize: "11px", fontWeight: 700 }}>1</span>
            </div>
            <div>
              {REFERRALS.slice(0, 4).map((r, i) => (
                <ReferralRow key={r.id} r={r} showDivider={i < 3} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Tab: Earned Rewards ──────────────────────────────────────────────────────
function EarnedRewardsTab() {
  const earned = TIERS.filter(t => t.status === "earned");
  const locked  = TIERS.filter(t => t.status !== "earned");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-amber-50 dark:bg-amber-950/30 rounded-lg flex items-center justify-center">
          <Trophy size={20} className="text-amber-500" />
        </div>
        <div>
          <h2 className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: "20px", fontWeight: 700 }}>Earned Rewards</h2>
          <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "14px" }}>{earned.length} of {TIERS.length} milestones unlocked</p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-zinc-700 dark:text-zinc-300 px-1" style={{ fontSize: "13px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em" }}>Unlocked 🎉</h3>
        {earned.map(tier => {
          const Icon = tier.icon;
          const { colorClass } = tier;
          return (
            <motion.div
              key={tier.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: tier.id * 0.08 }}
              className={`flex items-center gap-5 p-5 rounded-lg border-2 ${colorClass.bg} ${colorClass.border}`}
            >
              <div className="w-16 h-16 rounded-lg flex items-center justify-center flex-shrink-0 bg-white dark:bg-zinc-900 shadow-sm">
                <Icon size={28} className={colorClass.icon} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: "16px", fontWeight: 700 }}>{tier.label}</span>
                  <span className={`px-2 py-0.5 rounded-full ${colorClass.badge}`} style={{ fontSize: "11px", fontWeight: 600 }}>Tier {tier.id}</span>
                </div>
                <p className="text-zinc-700 dark:text-zinc-300 mt-0.5" style={{ fontSize: "15px", fontWeight: 600 }}>{tier.reward}</p>
                <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "13px" }}>{tier.description}</p>
                {tier.earnedDate && (
                  <p className="text-zinc-400 mt-1 flex items-center gap-1" style={{ fontSize: "12px" }}>
                    <Clock size={11} /> Earned {tier.earnedDate}
                  </p>
                )}
              </div>
              <div className="flex-shrink-0">
                <span className={`flex items-center gap-1 px-3 py-1.5 rounded-full ${colorClass.badge}`} style={{ fontSize: "13px", fontWeight: 600 }}>
                  <Check size={14} strokeWidth={2.5} /> Active
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="space-y-4">
        <h3 className="text-zinc-400 dark:text-zinc-600 px-1" style={{ fontSize: "13px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em" }}>Locked — Keep Going!</h3>
        {locked.map(tier => {
          const Icon = tier.icon;
          return (
            <div
              key={tier.id}
              className="flex items-center gap-5 p-5 rounded-lg border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40 opacity-70"
            >
              <div className="w-16 h-16 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0">
                <Icon size={28} className="text-zinc-400" />
              </div>
              <div className="flex-1">
                <p className="text-zinc-600 dark:text-zinc-400" style={{ fontSize: "16px", fontWeight: 700 }}>{tier.label}</p>
                <p className="text-zinc-500 dark:text-zinc-500" style={{ fontSize: "14px" }}>{tier.reward}</p>
                <p className="text-zinc-400 mt-1 flex items-center gap-1" style={{ fontSize: "13px" }}>
                  🔒 Unlock at {tier.threshold} referrals
                </p>
              </div>
              <div className="flex-shrink-0 text-right">
                <p className="text-zinc-400" style={{ fontSize: "13px" }}>{tier.threshold - Math.min(STATS.signedUp, tier.threshold)} more</p>
                <p className="text-zinc-400" style={{ fontSize: "12px" }}>to unlock</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Tab: Redeem ──────────────────────────────────────────────────────────────
function RedeemTab() {
  const [redeeming, setRedeeming] = useState<string | null>(null);
  const [redeemed, setRedeemed]   = useState<string[]>([]);

  const handleRedeem = (id: string) => {
    setRedeeming(id);
    setTimeout(() => {
      setRedeemed(prev => [...prev, id]);
      setRedeeming(null);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 p-6">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-2 right-2 w-40 h-40 bg-white rounded-full -translate-y-1/4 translate-x-1/4" />
        </div>
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-amber-100" style={{ fontSize: "13px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>Available Credits</p>
            <p className="text-white" style={{ fontSize: "48px", fontWeight: 800, lineHeight: 1 }}>{STATS.creditsAvailable}</p>
            <p className="text-amber-100" style={{ fontSize: "14px" }}>of {STATS.creditsEarned} total earned</p>
          </div>
          <div className="p-4 bg-white/20 rounded-lg">
            <Ticket size={40} className="text-white" />
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-zinc-900 dark:text-zinc-100 mb-4" style={{ fontSize: "18px", fontWeight: 700 }}>What Can You Redeem?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {REDEEMABLE.map(item => {
            const Icon = item.icon;
            const isRedeemed = redeemed.includes(item.id);
            const isRedeeming = redeeming === item.id;
            const canAfford = STATS.creditsAvailable >= item.cost;
            return (
              <div
                key={item.id}
                className={`p-5 rounded-lg border-2 transition-all ${
                  isRedeemed
                    ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/20"
                    : item.available && canAfford
                    ? "border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-amber-300 dark:hover:border-amber-700 hover:shadow-md"
                    : "border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 opacity-60"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${isRedeemed ? "bg-emerald-100 dark:bg-emerald-900/50" : "bg-amber-50 dark:bg-amber-950/30"}`}>
                    <Icon size={22} className={isRedeemed ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"} />
                  </div>
                  <div className="flex-1">
                    <p className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: "15px", fontWeight: 700 }}>{item.label}</p>
                    <p className="text-zinc-400 dark:text-zinc-500 mt-0.5" style={{ fontSize: "13px" }}>{item.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 rounded-full" style={{ fontSize: "12px", fontWeight: 700 }}>
                        <Ticket size={11} /> {item.cost} credit{item.cost > 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => !isRedeemed && canAfford && item.available && handleRedeem(item.id)}
                  disabled={!canAfford || !item.available || isRedeemed}
                  className={`w-full mt-4 py-2.5 rounded-lg transition-all ${
                    isRedeemed
                      ? "bg-emerald-500 text-white cursor-default"
                      : isRedeeming
                      ? "bg-amber-400 text-white cursor-wait"
                      : canAfford && item.available
                      ? "bg-amber-500 hover:bg-amber-600 text-white cursor-pointer"
                      : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
                  }`}
                  style={{ fontSize: "14px", fontWeight: 600 }}
                >
                  {isRedeemed ? "✓ Redeemed!" : isRedeeming ? "Redeeming…" : !canAfford ? `Need ${item.cost - STATS.creditsAvailable} more credit${item.cost - STATS.creditsAvailable > 1 ? "s" : ""}` : !item.available ? "Coming soon" : `Redeem for ${item.cost} credit${item.cost > 1 ? "s" : ""}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-4 p-5 rounded-lg bg-violet-50 dark:bg-violet-950/20 border border-violet-100 dark:border-violet-800">
        <div className="w-12 h-12 bg-violet-100 dark:bg-violet-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
          <TrendingUp size={22} className="text-violet-600 dark:text-violet-400" />
        </div>
        <div className="flex-1">
          <p className="text-violet-900 dark:text-violet-200" style={{ fontSize: "15px", fontWeight: 700 }}>Earn more credits</p>
          <p className="text-violet-600 dark:text-violet-400" style={{ fontSize: "13px" }}>Refer 1 more friend to unlock the VIP Seller Ribbon + earn another credit</p>
        </div>
        <ChevronRight size={18} className="text-violet-400 flex-shrink-0" />
      </div>
    </div>
  );
}

// ─── Tab: History ─────────────────────────────────────────────────────────────
function HistoryTab() {
  const [filter, setFilter] = useState<"all" | "signed_up" | "pending" | "declined">("all");
  const [search, setSearch] = useState("");

  const filtered = REFERRALS.filter(r => {
    const matchStatus = filter === "all" || r.status === filter;
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const counts = {
    all:       REFERRALS.length,
    signed_up: REFERRALS.filter(r => r.status === "signed_up").length,
    pending:   REFERRALS.filter(r => r.status === "pending").length,
    declined:  REFERRALS.filter(r => r.status === "declined").length,
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: "20px", fontWeight: 700 }}>Referral History</h2>
        <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg">
          <Search size={15} className="text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search friends…"
            className="bg-transparent text-zinc-700 dark:text-zinc-300 placeholder-zinc-400 outline-none"
            style={{ fontSize: "14px", width: 160 }}
          />
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(["all", "signed_up", "pending", "declined"] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors ${
              filter === f
                ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
            }`}
            style={{ fontSize: "13px", fontWeight: 600 }}
          >
            {f === "all" ? "All" : f === "signed_up" ? "✓ Signed up" : f === "pending" ? "⏳ Pending" : "✗ Declined"}
            <span className={`px-1.5 py-0.5 rounded-full ${filter === f ? "bg-white/20 dark:bg-zinc-900/20" : "bg-zinc-200 dark:bg-zinc-700"}`} style={{ fontSize: "11px" }}>
              {counts[f]}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Signed Up",  val: counts.signed_up, color: "text-emerald-600 dark:text-emerald-400" },
          { label: "Pending",    val: counts.pending,   color: "text-amber-600 dark:text-amber-400" },
          { label: "Declined",   val: counts.declined,  color: "text-zinc-400 dark:text-zinc-500" },
        ].map(s => (
          <div key={s.label} className="text-center p-4 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800">
            <p className={s.color} style={{ fontSize: "24px", fontWeight: 800 }}>{s.val}</p>
            <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "13px" }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-zinc-400">
            <Users size={32} className="mx-auto mb-3 opacity-40" />
            <p style={{ fontSize: "15px" }}>No referrals found</p>
          </div>
        ) : (
          filtered.map((r) => (
            <div key={r.id} className="flex items-center gap-4 px-5 py-4">
              <div className="relative flex-shrink-0">
                <img src={r.avatar} alt={r.name} className="w-10 h-10 rounded-full object-cover" />
                {r.status === "signed_up" && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-zinc-900 flex items-center justify-center">
                    <Check size={8} strokeWidth={3} className="text-white" />
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-zinc-800 dark:text-zinc-200" style={{ fontSize: "15px", fontWeight: 600 }}>{r.name}</p>
                <p className="text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5" style={{ fontSize: "13px" }}>
                  <Clock size={11} /> {r.date}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1 flex-shrink-0">
                {r.status === "signed_up" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400" style={{ fontSize: "12px", fontWeight: 600 }}>
                    <BadgeCheck size={12} /> Signed up
                  </span>
                ) : r.status === "pending" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400" style={{ fontSize: "12px", fontWeight: 600 }}>
                    <Clock size={12} /> Pending
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500" style={{ fontSize: "12px", fontWeight: 600 }}>
                    Declined
                  </span>
                )}
                {r.reward && (
                  <span className="text-amber-500 dark:text-amber-400" style={{ fontSize: "11px", fontWeight: 600 }}>{r.reward}</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
export function ReferralsView() {
  const [activeTab,    setActiveTab   ] = useState<Tab>("dashboard");
  const [inviteOpen,   setInviteOpen  ] = useState(false);
  const [animProgress, setAnimProgress] = useState(false);
  const [notifVisible, setNotifVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAnimProgress(true), 300);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setNotifVisible(true), 3000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!notifVisible) return;
    const t = setTimeout(() => setNotifVisible(false), 6000);
    return () => clearTimeout(t);
  }, [notifVisible]);

  const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "dashboard", label: "Dashboard",     icon: TrendingUp },
    { id: "rewards",   label: "Earned Rewards", icon: Award      },
    { id: "redeem",    label: "Redeem",         icon: Ticket     },
    { id: "history",   label: "History",        icon: Clock      },
  ];

  return (
    <div className="h-full overflow-y-auto bg-zinc-50 dark:bg-zinc-950">
      <ReferralToast visible={notifVisible} onDismiss={() => setNotifVisible(false)} />
      <InviteModal open={inviteOpen} onClose={() => setInviteOpen(false)} />

      <div className="sticky top-0 z-20 bg-zinc-50/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between pt-5 pb-3">
            <div>
              <h1 className="text-zinc-900 dark:text-zinc-50" style={{ fontSize: "clamp(20px, 2.5vw, 26px)", fontWeight: 800 }}>
                Referrals
              </h1>
              <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "14px" }}>
                Invite friends, climb tiers, and earn real rewards
              </p>
            </div>
            <button
              onClick={() => setInviteOpen(true)}
              className="hidden sm:flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors shadow-sm"
              style={{ fontSize: "14px", fontWeight: 700 }}
            >
              <Plus size={16} /> Invite a Friend
            </button>
          </div>

          <div className="flex gap-0 overflow-x-auto no-scrollbar">
            {TABS.map(tab => {
              const TIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 whitespace-nowrap transition-all ${
                    activeTab === tab.id
                      ? "border-violet-600 dark:border-violet-400 text-violet-600 dark:text-violet-400"
                      : "border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
                  }`}
                  style={{ fontSize: "14px", fontWeight: activeTab === tab.id ? 700 : 500 }}
                >
                  <TIcon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {activeTab === "dashboard" && <DashboardTab onOpenInvite={() => setInviteOpen(true)} animProgress={animProgress} />}
            {activeTab === "rewards"   && <EarnedRewardsTab />}
            {activeTab === "redeem"    && <RedeemTab />}
            {activeTab === "history"   && <HistoryTab />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
