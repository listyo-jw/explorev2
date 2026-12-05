import { useState, useRef } from "react";
import {
  User, Bell, Lock, CreditCard, Trash2, ChevronRight,
  Moon, Sun, Monitor, Check, Eye, EyeOff, Camera,
  MapPin, ShieldCheck, KeyRound, Package, Star,
  MessageCircle, Heart, Clock, FileText, Zap,
  Phone, Mail, Calendar, Home, AlertCircle, RefreshCw,
  Link as LinkIcon,
} from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────────
type Section =
  | "profile"
  | "contact"
  | "address"
  | "security"
  | "payment"
  | "preferences"
  | "links"
  | "danger";

interface Props {
  onNavChange?: (nav: string) => void;
}

// ─── Shared sub-components ──────────────────────────────────────────────────────
function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className="flex-shrink-0 relative focus:outline-none transition-colors"
      style={{
        width: 40, height: 22, borderRadius: 11,
        background: enabled ? "var(--foreground)" : "rgba(0,0,0,0.14)",
      }}
    >
      <span
        className="absolute transition-transform duration-200"
        style={{
          top: 3, left: 3, width: 16, height: 16, borderRadius: "50%",
          background: "var(--background)",
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
          transform: enabled ? "translateX(18px)" : "translateX(0)",
        }}
      />
    </button>
  );
}

function FieldInput({
  label, value, onChange, type = "text", placeholder, readOnly, hint,
}: {
  label: string; value: string; onChange?: (v: string) => void;
  type?: string; placeholder?: string; readOnly?: boolean; hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", fontWeight: 600, color: "rgba(0,0,0,0.45)" }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange?.(e.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`w-full border bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none transition-colors ${readOnly ? "opacity-50 cursor-default" : "focus:border-zinc-400 dark:focus:border-zinc-500"}`}
        style={{
          fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)",
          padding: "9px 12px", borderRadius: "var(--radius)",
          borderColor: "var(--border)",
        }}
      />
      {hint && (
        <p style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", color: "rgba(0,0,0,0.4)", margin: 0 }}>
          {hint}
        </p>
      )}
    </div>
  );
}

function SectionHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-zinc-900 dark:text-white" style={{ fontSize: "var(--text-h6)", fontWeight: 600, margin: "0 0 3px", lineHeight: 1.3 }}>
        {title}
      </h2>
      {description && (
        <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", margin: 0 }}>
          {description}
        </p>
      )}
    </div>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden ${className}`}
      style={{ borderRadius: "var(--radius)" }}
    >
      {children}
    </div>
  );
}

function Divider() {
  return <div style={{ borderBottom: "1px solid var(--border)" }} />;
}

function RowWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
      {children}
    </div>
  );
}

function RowLabel({ label, desc }: { label: string; desc?: string }) {
  return (
    <div className="flex-1 min-w-0">
      <p className="text-zinc-900 dark:text-white" style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", fontWeight: 500, margin: 0 }}>
        {label}
      </p>
      {desc && (
        <p className="text-zinc-400 dark:text-zinc-500 mt-0.5" style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", margin: 0 }}>
          {desc}
        </p>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: "verified" | "unverified" | "pending" }) {
  const map = {
    verified:   { bg: "rgba(46,125,50,0.1)",    color: "rgba(46,125,50,1)",    label: "Verified"   },
    pending:    { bg: "rgba(239,108,0,0.1)",    color: "rgba(180,80,0,1)",    label: "Pending"    },
    unverified: { bg: "rgba(0,0,0,0.06)",       color: "rgba(0,0,0,0.45)",    label: "Not verified" },
  };
  const s = map[status];
  return (
    <span
      style={{
        display: "inline-block", padding: "3px 9px",
        borderRadius: "var(--radius)",
        fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", fontWeight: 600,
        background: s.bg, color: s.color,
      }}
    >
      {s.label}
    </span>
  );
}

function GhostBtn({ children, onClick, destructive = false }: { children: React.ReactNode; onClick?: () => void; destructive?: boolean }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 border transition-colors hover:opacity-80"
      style={{
        fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", fontWeight: 600,
        borderRadius: "var(--radius)",
        borderColor: destructive ? "var(--destructive)" : "var(--border)",
        color: destructive ? "var(--destructive)" : "var(--foreground)",
        background: "transparent", flexShrink: 0,
      }}
    >
      {children}
    </button>
  );
}

// ─── Nav items ─────────────────────────────────────────────────────────────────
const NAV_ITEMS: { id: Section; label: string; icon: typeof User }[] = [
  { id: "profile",     label: "Profile",           icon: User       },
  { id: "contact",     label: "Contact",            icon: Phone      },
  { id: "address",     label: "Address",            icon: Home       },
  { id: "security",    label: "Security",           icon: Lock       },
  { id: "payment",     label: "Payment & Delivery", icon: CreditCard },
  { id: "preferences", label: "Preferences",        icon: Zap        },
  { id: "links",       label: "Quick Links",        icon: LinkIcon   },
  { id: "danger",      label: "Danger Zone",        icon: Trash2     },
];

// ─── Main ─────────────────────────────────────────────────────────────────────
export function SettingsView({ onNavChange }: Props) {
  const [activeSection, setActiveSection] = useState<Section>("profile");

  // Profile
  const [avatarUrl, setAvatarUrl]     = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("Jordan M.");
  const [bio, setBio]                 = useState("Selling stuff I no longer need. Austin, TX.");
  const [dob, setDob]                 = useState("1990-06-15");
  const memberSince                   = "March 2022";
  const rating                        = 4.8;
  const reviewCount                   = 34;
  const fileRef                       = useRef<HTMLInputElement>(null);

  // Contact
  const [email, setEmail]   = useState("jordan@example.com");
  const [phone, setPhone]   = useState("+1 (512) 555-0182");

  // Address
  const [street, setStreet]     = useState("1204 S Congress Ave");
  const [city, setCity]         = useState("Austin");
  const [state, setState]       = useState("TX");
  const [zip, setZip]           = useState("78704");
  const [prefillListing, setPrefillListing] = useState(true);

  // Security
  const [idStatus, setIdStatus]         = useState<"unverified" | "pending" | "verified">("unverified");
  const [passkeyAdded, setPasskeyAdded] = useState(false);
  const [showPw, setShowPw]             = useState(false);

  // Payment
  const [cardLast4, setCardLast4]       = useState("");
  const [cardAdded, setCardAdded]       = useState(false);
  const [deliveryPref, setDeliveryPref] = useState<"pickup" | "dropoff" | "both">("both");

  // Preferences
  const [commBuyer,   setCommBuyer  ] = useState(true);
  const [commSeller,  setCommSeller ] = useState(true);
  const [commGeneral, setCommGeneral] = useState(true);
  const [notifSales,      setNotifSales     ] = useState(true);
  const [notifMessages,   setNotifMessages  ] = useState(true);
  const [notifSaves,      setNotifSaves     ] = useState(false);
  const [notifPriceDrops, setNotifPriceDrops] = useState(true);
  const [notifEmail,      setNotifEmail     ] = useState(true);
  const [notifPush,       setNotifPush      ] = useState(true);

  // Save
  const [saved, setSaved] = useState(false);
  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setAvatarUrl(URL.createObjectURL(file));
  };

  const navigate = (id: string) => onNavChange?.(id);

  // ── Render sections ──────────────────────────────────────────────────────────
  return (
    <div className="flex h-full bg-zinc-50 dark:bg-zinc-950" style={{ fontFamily: "var(--font-family-base)" }}>

      {/* ── Left nav (desktop) ── */}
      <aside
        className="hidden md:flex flex-col flex-shrink-0 h-full border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
        style={{ width: 220 }}
      >
        {/* Profile mini-card */}
        <div className="px-4 pt-5 pb-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
          <div
            className="flex-shrink-0 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 overflow-hidden"
            style={{ width: 36, height: 36, borderRadius: "50%" }}
          >
            {avatarUrl
              ? <img src={avatarUrl} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : <User size={18} />}
          </div>
          <div className="min-w-0">
            <p className="text-zinc-900 dark:text-white truncate" style={{ fontSize: "var(--text-body2)", fontWeight: 600, margin: 0 }}>
              {displayName}
            </p>
            <p className="text-zinc-400 dark:text-zinc-500 truncate" style={{ fontSize: "var(--text-body3)", margin: 0 }}>
              My Account
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-2 px-2">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeSection === id;
            const isDanger = id === "danger";
            return (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 mb-0.5 transition-colors text-left"
                style={{
                  borderRadius: "var(--radius)",
                  background: isActive ? "rgba(0,0,0,0.06)" : "transparent",
                  color: isDanger ? "var(--destructive)" : isActive ? "var(--foreground)" : "rgba(0,0,0,0.5)",
                }}
              >
                <Icon size={15} style={{ flexShrink: 0 }} />
                <span style={{ fontSize: "var(--text-body2)", fontWeight: isActive ? 600 : 400 }}>{label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Mobile section scroller */}
        <div className="md:hidden overflow-x-auto border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex-shrink-0">
          <div className="flex gap-1 px-3 py-2 min-w-max">
            {NAV_ITEMS.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className="flex-shrink-0 px-3 py-1.5 transition-colors"
                style={{
                  borderRadius: "var(--radius)",
                  fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)",
                  fontWeight: activeSection === id ? 600 : 400,
                  background: activeSection === id ? "rgba(0,0,0,0.08)" : "transparent",
                  color: id === "danger" ? "var(--destructive)" : activeSection === id ? "var(--foreground)" : "rgba(0,0,0,0.5)",
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-2xl mx-auto px-4 py-7 flex flex-col gap-6">

            {/* ══ PROFILE ══ */}
            {activeSection === "profile" && (
              <div style={{ display: "contents" }}>
                <SectionHeader
                  title="Profile"
                  description="Your public-facing identity on Listyo."
                />

                {/* Avatar + member card */}
                <Card>
                  <div className="px-5 py-5 flex items-center gap-5" style={{ borderBottom: "1px solid var(--border)" }}>
                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      <div
                        className="flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 text-zinc-400 overflow-hidden"
                        style={{ width: 72, height: 72, borderRadius: "50%", border: "2px solid var(--border)" }}
                      >
                        {avatarUrl
                          ? <img src={avatarUrl} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          : <User size={30} />}
                      </div>
                      <button
                        onClick={() => fileRef.current?.click()}
                        className="absolute bottom-0 right-0 flex items-center justify-center bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-80 transition-opacity"
                        style={{ width: 26, height: 26, borderRadius: "50%", border: "2px solid var(--background)" }}
                      >
                        <Camera size={13} />
                      </button>
                      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                    </div>

                    {/* Name + stats */}
                    <div className="flex-1 min-w-0">
                      <p className="text-zinc-900 dark:text-white" style={{ fontSize: "var(--text-body1)", fontWeight: 700, margin: "0 0 2px" }}>
                        {displayName}
                      </p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1">
                          {[1,2,3,4,5].map(i => (
                            <Star
                              key={i}
                              size={13}
                              fill={i <= Math.round(rating) ? "currentColor" : "none"}
                              style={{ color: i <= Math.round(rating) ? "#f59e0b" : "rgba(0,0,0,0.2)" }}
                            />
                          ))}
                          <span className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "var(--text-body3)" }}>
                            {rating} ({reviewCount} reviews)
                          </span>
                        </div>
                      </div>
                      <p className="text-zinc-400 dark:text-zinc-500 mt-1" style={{ fontSize: "var(--text-body3)", margin: 0 }}>
                        Member since {memberSince}
                      </p>
                    </div>
                  </div>

                  {/* Fields */}
                  <div className="px-5 py-5 flex flex-col gap-4">
                    <FieldInput label="Display name" value={displayName} onChange={setDisplayName} placeholder="Your name" />
                    <div className="flex flex-col gap-1">
                      <label style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", fontWeight: 600, color: "rgba(0,0,0,0.45)" }}>
                        Bio / Motto
                      </label>
                      <textarea
                        rows={3}
                        value={bio}
                        onChange={e => setBio(e.target.value)}
                        placeholder="Tell buyers a bit about you..."
                        className="w-full border bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none focus:border-zinc-400 dark:focus:border-zinc-500 transition-colors resize-none"
                        style={{
                          fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)",
                          padding: "9px 12px", borderRadius: "var(--radius)", borderColor: "var(--border)",
                        }}
                      />
                    </div>
                    <FieldInput label="Date of birth" value={dob} onChange={setDob} type="date" hint="Used for age verification only. Not shown publicly." />
                    <FieldInput label="Member since" value={memberSince} readOnly hint="This is set automatically when you joined." />
                  </div>
                </Card>

                {/* Ratings summary */}
                <Card>
                  <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid var(--border)" }}>
                    <div>
                      <p className="text-zinc-900 dark:text-white" style={{ fontSize: "var(--text-body2)", fontWeight: 500, margin: 0 }}>
                        Ratings & Reviews
                      </p>
                      <p className="text-zinc-400 dark:text-zinc-500 mt-0.5" style={{ fontSize: "var(--text-body3)", margin: 0 }}>
                        {reviewCount} total reviews · {rating} average
                      </p>
                    </div>
                    <GhostBtn onClick={() => navigate("profile")}>View all</GhostBtn>
                  </div>
                  {[
                    { label: "As a seller",  rating: 4.9, count: 22 },
                    { label: "As a buyer",   rating: 4.6, count: 12 },
                  ].map(r => (
                    <div key={r.label} className="px-5 py-3 flex items-center justify-between" style={{ borderBottom: "1px solid var(--border)" }}>
                      <span className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)" }}>
                        {r.label}
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {[1,2,3,4,5].map(i => (
                            <Star key={i} size={12} fill={i <= Math.round(r.rating) ? "currentColor" : "none"} style={{ color: i <= Math.round(r.rating) ? "#f59e0b" : "rgba(0,0,0,0.2)" }} />
                          ))}
                        </div>
                        <span className="text-zinc-500" style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)" }}>
                          {r.rating} ({r.count})
                        </span>
                      </div>
                    </div>
                  ))}
                </Card>

                <SaveBtn onSave={handleSave} saved={saved} />
              </div>
            )}

            {/* ══ CONTACT ══ */}
            {activeSection === "contact" && (
              <div style={{ display: "contents" }}>
                <SectionHeader
                  title="Contact"
                  description="How buyers and Listyo can reach you."
                />
                <Card>
                  <div className="px-5 py-5 flex flex-col gap-4">
                    <FieldInput label="Contact email" value={email} onChange={setEmail} type="email" placeholder="you@example.com" />
                    <FieldInput label="Contact phone" value={phone} onChange={setPhone} type="tel" placeholder="+1 (555) 000-0000" hint="Only shared with confirmed buyers. Never shown publicly." />
                  </div>
                </Card>
                <SaveBtn onSave={handleSave} saved={saved} />
              </div>
            )}

            {/* ══ ADDRESS ══ */}
            {activeSection === "address" && (
              <div style={{ display: "contents" }}>
                <SectionHeader
                  title="Address"
                  description="Your home location. Used for pickup distance and listing prefill."
                />
                <Card>
                  <div className="px-5 py-5 flex flex-col gap-4">
                    <FieldInput label="Street address" value={street} onChange={setStreet} placeholder="123 Main St" />
                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-1">
                        <FieldInput label="City" value={city} onChange={setCity} />
                      </div>
                      <div>
                        <FieldInput label="State" value={state} onChange={setState} />
                      </div>
                      <div>
                        <FieldInput label="ZIP" value={zip} onChange={setZip} />
                      </div>
                    </div>
                  </div>
                  <Divider />
                  <div className="px-5 py-4 flex items-center gap-4">
                    <div className="flex-1">
                      <p className="text-zinc-900 dark:text-white" style={{ fontSize: "var(--text-body2)", fontWeight: 500, margin: 0 }}>
                        Pre-fill listing location
                      </p>
                      <p className="text-zinc-400 dark:text-zinc-500 mt-0.5" style={{ fontSize: "var(--text-body3)", margin: 0 }}>
                        Automatically use this address as the default pickup location on new listings
                      </p>
                    </div>
                    <Toggle enabled={prefillListing} onChange={setPrefillListing} />
                  </div>
                </Card>
                <SaveBtn onSave={handleSave} saved={saved} />
              </div>
            )}

            {/* ══ SECURITY ══ */}
            {activeSection === "security" && (
              <div style={{ display: "contents" }}>
                <SectionHeader
                  title="Security"
                  description="Identity verification and login credentials."
                />

                {/* ID Verification */}
                <Card>
                  <div className="px-5 py-4 flex items-start gap-4" style={{ borderBottom: "1px solid var(--border)" }}>
                    <div
                      className="flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ width: 38, height: 38, borderRadius: "var(--radius)", background: "rgba(0,0,0,0.04)" }}
                    >
                      <ShieldCheck size={19} style={{ color: idStatus === "verified" ? "rgba(46,125,50,1)" : "rgba(0,0,0,0.35)" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="text-zinc-900 dark:text-white" style={{ fontSize: "var(--text-body2)", fontWeight: 600, margin: 0 }}>
                          ID Verification
                        </p>
                        <StatusBadge status={idStatus} />
                      </div>
                      <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", margin: 0 }}>
                        Verified accounts get a badge and build buyer/seller trust. A government-issued ID is required.
                      </p>
                    </div>
                    {idStatus === "unverified" && (
                      <GhostBtn onClick={() => setIdStatus("pending")}>Verify ID</GhostBtn>
                    )}
                    {idStatus === "pending" && (
                      <div className="flex items-center gap-1.5 flex-shrink-0" style={{ color: "rgba(180,80,0,1)" }}>
                        <RefreshCw size={14} />
                        <span style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", fontWeight: 600 }}>In review</span>
                      </div>
                    )}
                    {idStatus === "verified" && (
                      <div className="flex items-center gap-1.5 flex-shrink-0" style={{ color: "rgba(46,125,50,1)" }}>
                        <Check size={14} />
                        <span style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", fontWeight: 600 }}>Verified</span>
                      </div>
                    )}
                  </div>

                  {/* Passkey */}
                  <div className="px-5 py-4 flex items-start gap-4" style={{ borderBottom: "1px solid var(--border)" }}>
                    <div
                      className="flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ width: 38, height: 38, borderRadius: "var(--radius)", background: "rgba(0,0,0,0.04)" }}
                    >
                      <KeyRound size={19} style={{ color: passkeyAdded ? "rgba(46,125,50,1)" : "rgba(0,0,0,0.35)" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="text-zinc-900 dark:text-white" style={{ fontSize: "var(--text-body2)", fontWeight: 600, margin: 0 }}>
                          Passkey
                        </p>
                        <StatusBadge status={passkeyAdded ? "verified" : "unverified"} />
                      </div>
                      <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", margin: 0 }}>
                        Sign in with Face ID, Touch ID, or your device PIN — no password needed.
                      </p>
                    </div>
                    <GhostBtn onClick={() => setPasskeyAdded(v => !v)}>
                      {passkeyAdded ? "Remove" : "Add passkey"}
                    </GhostBtn>
                  </div>

                  {/* Password */}
                  <div className="px-5 py-4 flex items-center gap-4">
                    <div
                      className="flex items-center justify-center flex-shrink-0"
                      style={{ width: 38, height: 38, borderRadius: "var(--radius)", background: "rgba(0,0,0,0.04)" }}
                    >
                      <Lock size={19} style={{ color: "rgba(0,0,0,0.35)" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-zinc-900 dark:text-white" style={{ fontSize: "var(--text-body2)", fontWeight: 600, margin: 0 }}>
                        Password
                      </p>
                      <p className="text-zinc-400 dark:text-zinc-500 mt-0.5" style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", margin: 0 }}>
                        Last changed 3 months ago
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type={showPw ? "text" : "password"}
                        defaultValue="password123"
                        className="border bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white outline-none focus:border-zinc-400 transition-colors"
                        style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", padding: "7px 10px", borderRadius: "var(--radius)", borderColor: "var(--border)", width: 130 }}
                      />
                      <button onClick={() => setShowPw(v => !v)} className="text-zinc-400 hover:text-zinc-600 transition-colors">
                        {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {/* ══ PAYMENT & DELIVERY ══ */}
            {activeSection === "payment" && (
              <div style={{ display: "contents" }}>
                <SectionHeader
                  title="Payment & Delivery"
                  description="How you pay, get paid, and how items move."
                />

                {/* Credit card */}
                <Card>
                  <div className="px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
                    <p className="text-zinc-400 dark:text-zinc-500 mb-3" style={{ fontSize: "10px", fontFamily: "var(--font-family-base)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.09em", margin: "0 0 12px" }}>
                      Payment method
                    </p>
                    {cardAdded ? (
                      <div className="flex items-center gap-3">
                        <div
                          className="flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 flex-shrink-0"
                          style={{ width: 42, height: 28, borderRadius: 6 }}
                        >
                          <CreditCard size={16} style={{ color: "rgba(0,0,0,0.45)" }} />
                        </div>
                        <div className="flex-1">
                          <p className="text-zinc-900 dark:text-white" style={{ fontSize: "var(--text-body2)", fontWeight: 500, margin: 0 }}>
                            •••• •••• •••• {cardLast4 || "4242"}
                          </p>
                          <p className="text-zinc-400 mt-0.5" style={{ fontSize: "var(--text-body3)", margin: 0 }}>Expires 08/27</p>
                        </div>
                        <GhostBtn onClick={() => setCardAdded(false)}>Remove</GhostBtn>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-3 py-4 text-center">
                        <div
                          className="flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 text-zinc-400"
                          style={{ width: 44, height: 44, borderRadius: "var(--radius)" }}
                        >
                          <CreditCard size={20} />
                        </div>
                        <p className="text-zinc-400" style={{ fontSize: "var(--text-body2)", margin: 0 }}>No card on file</p>
                        <button
                          onClick={() => { setCardAdded(true); setCardLast4("4242"); }}
                          className="px-4 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-80 transition-opacity"
                          style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", borderRadius: "var(--radius)", fontWeight: 600 }}
                        >
                          Add card
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Pickup vs Drop-off */}
                  <div className="px-5 py-5">
                    <p className="text-zinc-400 dark:text-zinc-500 mb-3" style={{ fontSize: "10px", fontFamily: "var(--font-family-base)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.09em", margin: "0 0 14px" }}>
                      Default delivery preference
                    </p>
                    <div className="grid grid-cols-3 gap-3">
                      {([
                        { id: "pickup",  label: "Pickup only",    icon: MapPin   },
                        { id: "dropoff", label: "Drop-off only",  icon: Package  },
                        { id: "both",    label: "Both",           icon: RefreshCw },
                      ] as const).map(opt => (
                        <button
                          key={opt.id}
                          onClick={() => setDeliveryPref(opt.id)}
                          className="flex flex-col items-center gap-2 py-4 border-2 transition-all"
                          style={{
                            borderRadius: "var(--radius)",
                            borderColor: deliveryPref === opt.id ? "var(--foreground)" : "var(--border)",
                            background: deliveryPref === opt.id ? "rgba(0,0,0,0.03)" : "transparent",
                          }}
                        >
                          <opt.icon
                            size={18}
                            style={{ color: deliveryPref === opt.id ? "var(--foreground)" : "rgba(0,0,0,0.35)" }}
                          />
                          <span
                            style={{
                              fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)",
                              fontWeight: deliveryPref === opt.id ? 600 : 400,
                              color: deliveryPref === opt.id ? "var(--foreground)" : "rgba(0,0,0,0.45)",
                            }}
                          >
                            {opt.label}
                          </span>
                        </button>
                      ))}
                    </div>
                    <p className="text-zinc-400 mt-3" style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", margin: "10px 0 0" }}>
                      This pre-selects on new listings but can be changed per listing.
                    </p>
                  </div>
                </Card>

                <SaveBtn onSave={handleSave} saved={saved} />
              </div>
            )}

            {/* ══ PREFERENCES ══ */}
            {activeSection === "preferences" && (
              <div style={{ display: "contents" }}>
                <SectionHeader
                  title="Preferences"
                  description="Communication and notification settings."
                />

                {/* Communication */}
                <Card>
                  <div className="px-5 pt-5 pb-2">
                    <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "10px", fontFamily: "var(--font-family-base)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.09em", margin: "0 0 4px" }}>
                      Communication preferences
                    </p>
                    <p className="text-zinc-400 dark:text-zinc-500 mb-4" style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", margin: 0 }}>
                      Choose which types of messages you want to receive.
                    </p>
                  </div>
                  {[
                    { label: "Buyer messages",   desc: "Messages from people buying from you",      value: commBuyer,   setter: setCommBuyer   },
                    { label: "Seller messages",  desc: "Messages from sellers on items you want",   value: commSeller,  setter: setCommSeller  },
                    { label: "General messages", desc: "Support, announcements and system messages", value: commGeneral, setter: setCommGeneral },
                  ].map(row => (
                    <RowWrap key={row.label}>
                      <RowLabel label={row.label} desc={row.desc} />
                      <Toggle enabled={row.value} onChange={row.setter} />
                    </RowWrap>
                  ))}
                  <div style={{ height: 4 }} />
                </Card>

                {/* Notifications */}
                <Card>
                  <div className="px-5 pt-5 pb-2">
                    <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "10px", fontFamily: "var(--font-family-base)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.09em", margin: "0 0 4px" }}>
                      Notification events
                    </p>
                  </div>
                  {[
                    { label: "Item sold",         desc: "When a listing of yours sells",              value: notifSales,      setter: setNotifSales      },
                    { label: "New messages",       desc: "When a buyer or seller sends you a message", value: notifMessages,   setter: setNotifMessages   },
                    { label: "Saves & likes",      desc: "When someone saves your listing",            value: notifSaves,      setter: setNotifSaves      },
                    { label: "Price drop alerts",  desc: "When items you follow drop in price",        value: notifPriceDrops, setter: setNotifPriceDrops },
                  ].map(row => (
                    <RowWrap key={row.label}>
                      <RowLabel label={row.label} desc={row.desc} />
                      <Toggle enabled={row.value} onChange={row.setter} />
                    </RowWrap>
                  ))}
                  <div style={{ height: 4 }} />
                </Card>

                {/* Delivery channels */}
                <Card>
                  <div className="px-5 pt-5 pb-2">
                    <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: "10px", fontFamily: "var(--font-family-base)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.09em", margin: "0 0 4px" }}>
                      How to notify me
                    </p>
                  </div>
                  {[
                    { label: "Email",              desc: "Send to " + email,                value: notifEmail, setter: setNotifEmail },
                    { label: "Push notifications", desc: "Browser and mobile push alerts",  value: notifPush,  setter: setNotifPush  },
                  ].map(row => (
                    <RowWrap key={row.label}>
                      <RowLabel label={row.label} desc={row.desc} />
                      <Toggle enabled={row.value} onChange={row.setter} />
                    </RowWrap>
                  ))}
                  <div style={{ height: 4 }} />
                </Card>

                <SaveBtn onSave={handleSave} saved={saved} />
              </div>
            )}

            {/* ══ QUICK LINKS ══ */}
            {activeSection === "links" && (
              <div style={{ display: "contents" }}>
                <SectionHeader
                  title="Quick Links"
                  description="Jump straight to key parts of your account."
                />

                {/* Main shortcuts */}
                <Card>
                  {([
                    { id: "profile",      label: "Seller Dashboard",  desc: "Your active listings and stats",            icon: FileText       },
                    { id: "messages",     label: "Messages",           desc: "All your buyer and seller conversations",   icon: MessageCircle  },
                    { id: "notifications",label: "Notifications",      desc: "Alerts, sales activity and price drops",    icon: Bell           },
                    { id: "saved",        label: "Saved",              desc: "Listings you've bookmarked",                icon: Heart          },
                    { id: "recents",      label: "Recent Activity",    desc: "Items you've recently viewed",              icon: Clock          },
                    { id: "home",         label: "Following",          desc: "Sellers and shops you follow",              icon: User           },
                  ] as { id: string; label: string; desc: string; icon: typeof User }[]).map((link, i, arr) => (
                    <button
                      key={link.id}
                      onClick={() => navigate(link.id)}
                      className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                      style={{ borderBottom: i < arr.length - 1 ? "1px solid var(--border)" : "none" }}
                    >
                      <div
                        className="flex-shrink-0 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 text-zinc-500"
                        style={{ width: 36, height: 36, borderRadius: "var(--radius)" }}
                      >
                        <link.icon size={17} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-zinc-900 dark:text-white" style={{ fontSize: "var(--text-body2)", fontWeight: 500, margin: 0 }}>
                          {link.label}
                        </p>
                        <p className="text-zinc-400 dark:text-zinc-500 mt-0.5" style={{ fontSize: "var(--text-body3)", margin: 0 }}>
                          {link.desc}
                        </p>
                      </div>
                      <ChevronRight size={16} style={{ color: "rgba(0,0,0,0.25)", flexShrink: 0 }} />
                    </button>
                  ))}
                </Card>

                {/* Seller Dashboard CTA */}
                <div
                  className="flex items-center gap-4 p-5"
                  style={{
                    borderRadius: "var(--radius)",
                    background: "var(--foreground)",
                    color: "var(--background)",
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <p style={{ fontSize: "var(--text-body2)", fontWeight: 700, margin: "0 0 2px", color: "var(--background)" }}>
                      Seller Dashboard
                    </p>
                    <p style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", color: "rgba(255,255,255,0.6)", margin: 0 }}>
                      Manage listings, track sales, and see your performance stats.
                    </p>
                  </div>
                  <button
                    onClick={() => navigate("profile")}
                    className="flex-shrink-0 px-4 py-2 hover:opacity-80 transition-opacity"
                    style={{
                      fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", fontWeight: 600,
                      borderRadius: "var(--radius)",
                      background: "var(--background)", color: "var(--foreground)",
                    }}
                  >
                    Go to dashboard
                  </button>
                </div>
              </div>
            )}

            {/* ══ DANGER ZONE ══ */}
            {activeSection === "danger" && (
              <div style={{ display: "contents" }}>
                <SectionHeader title="Danger Zone" description="Irreversible actions. Please proceed with caution." />
                <Card>
                  {[
                    { label: "Deactivate account",   desc: "Temporarily hide your profile. You can reactivate anytime.",               action: "Deactivate",      destructive: false },
                    { label: "Delete all listings",  desc: "Permanently delete all active and archived listings. Cannot be undone.",   action: "Delete listings", destructive: true  },
                    { label: "Delete account",       desc: "Permanently delete your account and all data. Cannot be undone.",          action: "Delete account",  destructive: true  },
                  ].map((row, i, arr) => (
                    <div
                      key={row.label}
                      className="flex items-center gap-4 px-5 py-4"
                      style={{ borderBottom: i < arr.length - 1 ? "1px solid var(--border)" : "none" }}
                    >
                      <RowLabel label={row.label} desc={row.desc} />
                      <GhostBtn destructive={row.destructive}>{row.action}</GhostBtn>
                    </div>
                  ))}
                </Card>
              </div>
            )}

            <div style={{ height: 40 }} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Save button ───────────────────────────────────────────────────────────────
function SaveBtn({ onSave, saved }: { onSave: () => void; saved: boolean }) {
  return (
    <div className="flex justify-end">
      <button
        onClick={onSave}
        className="flex items-center gap-2 px-5 py-2.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-80 transition-opacity"
        style={{ fontSize: "var(--text-body2)", fontFamily: "var(--font-family-base)", borderRadius: "var(--radius)", fontWeight: 600 }}
      >
        {saved ? <span style={{ display: "contents" }}><Check size={14} aria-hidden="true" /> Saved</span> : "Save changes"}
      </button>
    </div>
  );
}