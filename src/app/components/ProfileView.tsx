import { useState, useId } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Package,
  DollarSign,
  Eye,
  TrendingUp,
  Star,
  MapPin,
  Calendar,
  ChevronRight,
  Heart,
  MessageCircle,
  Repeat2,
  Pencil,
  Trash2,
  Plus,
  X,
} from "lucide-react";

// ─── Chart data ───────────────────────────────────────────────────────────────
const activityData = [
  { day: "Jan 22", views: 18, likes: 4,  sales: 0 },
  { day: "Jan 25", views: 34, likes: 9,  sales: 1 },
  { day: "Jan 28", views: 28, likes: 6,  sales: 0 },
  { day: "Feb 1",  views: 52, likes: 14, sales: 2 },
  { day: "Feb 4",  views: 41, likes: 11, sales: 1 },
  { day: "Feb 7",  views: 67, likes: 19, sales: 3 },
  { day: "Feb 10", views: 55, likes: 15, sales: 2 },
  { day: "Feb 13", views: 83, likes: 24, sales: 4 },
  { day: "Feb 16", views: 74, likes: 21, sales: 3 },
  { day: "Feb 19", views: 98, likes: 31, sales: 5 },
  { day: "Feb 21", views: 112,likes: 38, sales: 6 },
];

// ─── Recent listings ──────────────────────────────────────────────────────────
const initialListings = [
  {
    id: 1,
    title: "Sony WH-1000XM5 Wireless Noise Cancelling Headphones",
    price: "$249",
    status: "active",
    views: 184,
    likes: 27,
    image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=120&h=120&fit=crop",
    timeAgo: "2d ago",
  },
  {
    id: 2,
    title: "iPad Pro 12.9\" M2 256GB Space Grey + Apple Pencil",
    price: "$899",
    status: "active",
    views: 312,
    likes: 44,
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=120&h=120&fit=crop",
    timeAgo: "4d ago",
  },
  {
    id: 3,
    title: "DJI Mini 4 Pro Drone Fly More Combo",
    price: "$760",
    status: "sold",
    views: 521,
    likes: 68,
    image: "https://images.unsplash.com/photo-1611005813863-6c1bc3d3908b?w=120&h=120&fit=crop",
    timeAgo: "1w ago",
  },
  {
    id: 4,
    title: "Fujifilm X100VI Digital Camera — Barely Used",
    price: "$1,550",
    status: "sold",
    views: 743,
    likes: 91,
    image: "https://images.unsplash.com/photo-1512790182412-b19e6d62bc39?w=120&h=120&fit=crop",
    timeAgo: "2w ago",
  },
];

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  accent: string;
}) {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <span
          className="text-zinc-500 dark:text-zinc-400"
          style={{ fontSize: "13px" }}
        >
          {label}
        </span>
        <span
          className={`w-8 h-8 flex items-center justify-center ${accent}`}
          style={{ borderRadius: "8px" }}
        >
          <Icon size={15} />
        </span>
      </div>
      <div>
        <p
          className="font-medium text-zinc-900 dark:text-white"
          style={{ fontSize: "clamp(20px, 2vw, 26px)" }}
        >
          {value}
        </p>
        {sub && (
          <p
            className="text-zinc-400 dark:text-zinc-500 mt-0.5"
            style={{ fontSize: "12px" }}
          >
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Custom tooltip ───────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-lg px-3 py-2"
      style={{ fontSize: "12px", borderRadius: "8px" }}
    >
      <p className="text-zinc-500 dark:text-zinc-400 mb-1">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={`${entry.name}-${i}`} style={{ color: entry.color }}>
          {entry.name.charAt(0).toUpperCase() + entry.name.slice(1)}: <strong>{entry.value}</strong>
        </p>
      ))}
    </div>
  );
}

// ─── Tab button ───────────────────────────────────────────────────────────────
function TabBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 transition-colors whitespace-nowrap border-b-2 ${
        active
          ? "border-zinc-900 dark:border-white text-zinc-900 dark:text-white"
          : "border-transparent text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
      }`}
      style={{ fontSize: "14px" }}
    >
      {children}
    </button>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
export function ProfileView() {
  const [chartMetric, setChartMetric] = useState<"views" | "likes" | "sales">("views");
  const [activeTab, setActiveTab] = useState<"listings" | "sold" | "activity">("listings");
  const [listings, setListings] = useState(initialListings);
  const [editingListing, setEditingListing] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({ title: "", price: "", image: "" });

  // Unique IDs for SVG gradient elements — prevents duplicate-key warnings
  // when recharts renders multiple charts or the component mounts twice
  const uid = useId().replace(/:/g, "");
  const gradActive = `grad-active-${uid}`;

  const metricColor = {
    views: "#6366f1",
    likes: "#f43f5e",
    sales: "#10b981",
  };

  const metricStopColor = metricColor[chartMetric];

  const handleEdit = (listing: any) => {
    setEditingListing(listing);
    setFormData({ title: listing.title, price: listing.price, image: listing.image });
  };

  const handleSaveEdit = () => {
    if (editingListing) {
      setListings(listings.map(l =>
        l.id === editingListing.id
          ? { ...l, title: formData.title, price: formData.price, image: formData.image }
          : l
      ));
      setEditingListing(null);
      setFormData({ title: "", price: "", image: "" });
    }
  };

  const handleDelete = (id: number) => {
    setListings(listings.filter(l => l.id !== id));
    setDeletingId(null);
  };

  const handleAdd = () => {
    const newId = Math.max(...listings.map(l => l.id)) + 1;
    setListings([...listings, {
      id: newId,
      title: formData.title,
      price: formData.price,
      image: formData.image || "https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=120&h=120&fit=crop",
      status: "active",
      views: 0,
      likes: 0,
      timeAgo: "Just now"
    }]);
    setShowAddModal(false);
    setFormData({ title: "", price: "", image: "" });
  };

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">

        {/* ── Profile header ── */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <img
                src="https://images.unsplash.com/photo-1579171817110-e4aa2d543305?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=160&h=160&fit=crop&crop=face"
                alt="Your listings profile"
                className="w-20 h-20 object-cover rounded-full border-2 border-zinc-100 dark:border-zinc-800"
              />
              <span className="absolute bottom-0.5 right-0.5 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-zinc-900" />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1
                  className="font-medium text-zinc-900 dark:text-white"
                  style={{ fontSize: "clamp(18px, 2vw, 22px)" }}
                >
                  Alex Ford
                </h1>
                <span
                  className="bg-emerald-50 dark:bg-emerald-900/30 text-[#090] dark:text-[#090] px-2 py-0.5"
                  style={{ fontSize: "11px", borderRadius: "8px" }}
                >
                  Active seller
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-zinc-400 dark:text-zinc-500 mb-2" style={{ fontSize: "13px" }}>
                <span className="flex items-center gap-1">
                  <MapPin size={13} /> Austin, TX
                </span>
                <span className="flex items-center gap-1">
                  <Star size={13} className="text-amber-400" />
                  <span>4.9 rating · 38 reviews</span>
                </span>
              </div>
              <div className="flex items-center gap-1 text-zinc-400 dark:text-zinc-500" style={{ fontSize: "13px" }}>
                <Calendar size={13} /> Joined Jan 2024
              </div>
            </div>

            {/* Edit profile */}
            <button
              className="flex-shrink-0 px-4 py-2 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
              style={{ fontSize: "13px", borderRadius: "8px" }}
            >
              Edit profile
            </button>
          </div>
        </div>

        {/* ── Stat cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            icon={Package}
            label="Active listings"
            value={listings.filter(l => l.status === "active").length.toString()}
            sub="+3 this week"
            accent="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500"
          />
          <StatCard
            icon={DollarSign}
            label="Total earned"
            value="$6,840"
            sub="Last 30 days"
            accent="bg-emerald-50 dark:bg-emerald-900/30 text-[#090]"
          />
          <StatCard
            icon={Eye}
            label="Listing views"
            value="2,341"
            sub="+18% vs last mo."
            accent="bg-violet-50 dark:bg-violet-900/30 text-violet-500"
          />
          <StatCard
            icon={TrendingUp}
            label="Items sold"
            value="47"
            sub="All time"
            accent="bg-rose-50 dark:bg-rose-900/30 text-rose-500"
          />
        </div>

        {/* ── Activity chart ── */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2
              className="font-medium text-zinc-900 dark:text-white"
              style={{ fontSize: "16px" }}
            >
              Listing activity
            </h2>
            {/* Metric toggle */}
            <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1" style={{ borderRadius: "8px" }}>
              {(["views", "likes", "sales"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setChartMetric(m)}
                  className={`px-3 py-1 transition-all capitalize ${
                    chartMetric === m
                      ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm"
                      : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                  }`}
                  style={{ fontSize: "12px", borderRadius: "8px" }}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={activityData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <defs>
                <linearGradient id={gradActive} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={metricStopColor} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={metricStopColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid key="grid" strokeDasharray="3 3" stroke="rgba(128,128,128,0.12)" vertical={false} />
              <XAxis
                key="xaxis"
                dataKey="day"
                tick={{ fontSize: 11, fill: "rgba(128,128,128,0.7)" }}
                axisLine={false}
                tickLine={false}
                interval={2}
              />
              <YAxis
                key="yaxis"
                tick={{ fontSize: 11, fill: "rgba(128,128,128,0.7)" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip key="tooltip" content={<CustomTooltip />} />
              <Area
                key={`area-${chartMetric}`}
                type="monotone"
                dataKey={chartMetric}
                stroke={metricColor[chartMetric]}
                strokeWidth={2}
                fill={`url(#${gradActive})`}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0 }}
                isAnimationActive={true}
                animationBegin={0}
                animationDuration={900}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* ── Tabs + listings ── */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
          {/* Tab row with Add button */}
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 px-4">
            <div className="flex">
              <TabBtn active={activeTab === "listings"} onClick={() => setActiveTab("listings")}>
                Active listings
              </TabBtn>
              <TabBtn active={activeTab === "sold"} onClick={() => setActiveTab("sold")}>
                Sold
              </TabBtn>
              <TabBtn active={activeTab === "activity"} onClick={() => setActiveTab("activity")}>
                Recent activity
              </TabBtn>
            </div>
            {activeTab === "listings" && (
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1.5 px-3 bg-zinc-700 hover:bg-zinc-600 text-white transition-colors"
                style={{ fontSize: "13px", borderRadius: "8px", paddingTop: "16px", paddingBottom: "16px" }}
              >
                <Plus size={16} />
                Add Listing
              </button>
            )}
          </div>

          {/* Listings list */}
          {(activeTab === "listings" || activeTab === "sold") && (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {listings
                .filter((l) =>
                  activeTab === "listings" ? l.status === "active" : l.status === "sold"
                )
                .map((listing) => (
                  <div
                    key={listing.id}
                    className="flex items-center gap-4 px-5 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors group"
                  >
                    {/* Thumbnail */}
                    <img
                      src={listing.image}
                      alt={listing.title}
                      className="w-14 h-14 object-cover flex-shrink-0"
                      style={{ borderRadius: "8px" }}
                    />
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-zinc-900 dark:text-white truncate mb-1"
                        style={{ fontSize: "14px" }}
                      >
                        {listing.title}
                      </p>
                      <div className="flex items-center gap-3 text-zinc-400 dark:text-zinc-500" style={{ fontSize: "12px" }}>
                        <span className="flex items-center gap-1">
                          <Eye size={12} /> {listing.views}
                        </span>
                        <span className="flex items-center gap-1">
                          <Heart size={12} /> {listing.likes}
                        </span>
                        <span>{listing.timeAgo}</span>
                      </div>
                    </div>
                    {/* Price + status */}
                    <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                      <span
                        className="font-medium text-zinc-900 dark:text-white"
                        style={{ fontSize: "15px" }}
                      >
                        {listing.price}
                      </span>
                      <span
                        className={`px-2 py-0.5 ${
                          listing.status === "active"
                            ? "bg-emerald-50 dark:bg-emerald-900/30 text-[#090]"
                            : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                        }`}
                        style={{ fontSize: "11px", borderRadius: "8px" }}
                      >
                        {listing.status === "active" ? "Active" : "Sold"}
                      </span>
                    </div>
                    {/* Action buttons */}
                    {activeTab === "listings" && (
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleEdit(listing); }}
                          className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
                          style={{ borderRadius: "6px" }}
                          title="Edit listing"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeletingId(listing.id); }}
                          className="p-1.5 text-zinc-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          style={{ borderRadius: "6px" }}
                          title="Delete listing"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}

              {listings.filter((l) =>
                activeTab === "listings" ? l.status === "active" : l.status === "sold"
              ).length === 0 && (
                <div className="py-12 text-center text-zinc-400 dark:text-zinc-600" style={{ fontSize: "14px" }}>
                  Nothing here yet
                </div>
              )}
            </div>
          )}

          {/* Activity tab */}
          {activeTab === "activity" && (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {[
                { icon: Heart,         color: "text-rose-500",    bg: "bg-rose-50 dark:bg-rose-900/20",    text: "Sara Mitchell liked your PS5 Slim listing",              time: "2m ago"  },
                { icon: MessageCircle, color: "text-blue-500",    bg: "bg-blue-50 dark:bg-blue-900/20",    text: "James Rivera sent you a message about the drone listing", time: "18m ago" },
                { icon: DollarSign,    color: "text-[#090]", bg: "bg-emerald-50 dark:bg-emerald-900/20", text: "Sale completed — DJI Mini 4 Pro · $760",               time: "1h ago"  },
                { icon: Eye,           color: "text-violet-500",  bg: "bg-violet-50 dark:bg-violet-900/20",  text: "Your iPad Pro listing reached 300 views",              time: "3h ago"  },
                { icon: Repeat2,       color: "text-indigo-500",  bg: "bg-indigo-50 dark:bg-indigo-900/20",  text: "Taylor Kim reposted your Sony headphones listing",     time: "5h ago"  },
                { icon: Star,          color: "text-amber-500",   bg: "bg-amber-50 dark:bg-amber-900/20",    text: "New 5-star review from @james_r — \"Fast and reliable!\"", time: "1d ago" },
              ].map((ev, i) => (
                <div key={i} className="flex items-start gap-4 px-5 py-4">
                  <span className={`w-8 h-8 flex items-center justify-center flex-shrink-0 ${ev.bg} ${ev.color}`} style={{ borderRadius: "8px" }}>
                    <ev.icon size={15} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-zinc-700 dark:text-zinc-300" style={{ fontSize: "13px", lineHeight: "1.5" }}>
                      {ev.text}
                    </p>
                    <p className="text-zinc-400 dark:text-zinc-500 mt-0.5" style={{ fontSize: "11px" }}>
                      {ev.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom breathing room */}
        <div className="h-6" />
      </div>

      {/* ── Edit Modal ── */}
      {editingListing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 w-full max-w-lg" style={{ borderRadius: "8px" }}>
            <div className="flex items-center justify-between p-5 border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="font-medium text-zinc-900 dark:text-white" style={{ fontSize: "16px" }}>Edit Listing</h3>
              <button
                onClick={() => { setEditingListing(null); setFormData({ title: "", price: "", image: "" }); }}
                className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 mb-1.5" style={{ fontSize: "13px" }}>Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white"
                  style={{ fontSize: "14px", borderRadius: "8px" }}
                />
              </div>
              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 mb-1.5" style={{ fontSize: "13px" }}>Price</label>
                <input
                  type="text"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white"
                  style={{ fontSize: "14px", borderRadius: "8px" }}
                  placeholder="$99"
                />
              </div>
              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 mb-1.5" style={{ fontSize: "13px" }}>Image URL</label>
                <input
                  type="text"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white"
                  style={{ fontSize: "14px", borderRadius: "8px" }}
                  placeholder="https://..."
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 p-5 border-t border-zinc-100 dark:border-zinc-800">
              <button
                onClick={() => { setEditingListing(null); setFormData({ title: "", price: "", image: "" }); }}
                className="px-4 py-2 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                style={{ fontSize: "13px", borderRadius: "8px" }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-white transition-colors"
                style={{ fontSize: "13px", borderRadius: "8px" }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Modal ── */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 w-full max-w-lg" style={{ borderRadius: "8px" }}>
            <div className="flex items-center justify-between p-5 border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="font-medium text-zinc-900 dark:text-white" style={{ fontSize: "16px" }}>Add New Listing</h3>
              <button
                onClick={() => { setShowAddModal(false); setFormData({ title: "", price: "", image: "" }); }}
                className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 mb-1.5" style={{ fontSize: "13px" }}>Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white"
                  style={{ fontSize: "14px", borderRadius: "8px" }}
                  placeholder="Enter listing title"
                />
              </div>
              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 mb-1.5" style={{ fontSize: "13px" }}>Price</label>
                <input
                  type="text"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white"
                  style={{ fontSize: "14px", borderRadius: "8px" }}
                  placeholder="$99"
                />
              </div>
              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 mb-1.5" style={{ fontSize: "13px" }}>Image URL (optional)</label>
                <input
                  type="text"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white"
                  style={{ fontSize: "14px", borderRadius: "8px" }}
                  placeholder="https://..."
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 p-5 border-t border-zinc-100 dark:border-zinc-800">
              <button
                onClick={() => { setShowAddModal(false); setFormData({ title: "", price: "", image: "" }); }}
                className="px-4 py-2 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                style={{ fontSize: "13px", borderRadius: "8px" }}
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                disabled={!formData.title || !formData.price}
                className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ fontSize: "13px", borderRadius: "8px" }}
              >
                Add Listing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation ── */}
      {deletingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 w-full max-w-sm" style={{ borderRadius: "8px" }}>
            <div className="p-5">
              <h3 className="font-medium text-zinc-900 dark:text-white mb-2" style={{ fontSize: "16px" }}>Delete Listing?</h3>
              <p className="text-zinc-600 dark:text-zinc-400" style={{ fontSize: "14px" }}>
                This action cannot be undone. The listing will be permanently removed.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 p-5 border-t border-zinc-100 dark:border-zinc-800">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                style={{ fontSize: "13px", borderRadius: "8px" }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
                className="px-4 py-2 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 transition-colors"
                style={{ fontSize: "13px", borderRadius: "8px" }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
