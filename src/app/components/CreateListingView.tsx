import { useState, useId } from "react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ChevronDown, Camera, Plus, Bold, Italic, Underline, List as ListIcon, ChevronUp, X } from "lucide-react";
import svgPaths from "../../imports/svg-g7m5nxn6mj";
import imgBg   from "figma:asset/c2dcf89a90bd9dc3bbbf1573e74df33433d8468d.png";
import imgLogo from "figma:asset/e2d1068f5fa2c549de1e3035303b67b1857b1294.png";
import imgPhoto1 from "figma:asset/191a494ba514bc0d70e7d0f3dec911134da83fb7.png";
import imgPhoto2 from "figma:asset/3fa621049ef24c44f533623e2cf1da65bafe13f9.png";

// ─── Constants ────────────────────────────────────────────────────────────────
const AUSTIN: [number, number] = [30.2672, -97.7431];

const MACBOOK_PHOTOS: string[] = [
  // [0] = Cover — shown first in grid + carousel preview
  "https://images.unsplash.com/photo-1533193045359-7855d8ed65f8?w=800&h=600&fit=crop",
  imgPhoto1 as unknown as string,
  imgPhoto2 as unknown as string,
  "https://images.unsplash.com/photo-1713557670055-7df8d5502a51?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1642925021894-b80660d7bd93?w=800&h=600&fit=crop",
];

const CATEGORIES = [
  "Electronics","Furniture","Clothing & Accessories","Home & Garden",
  "Sports & Outdoors","Books & Media","Toys & Games","Automotive",
  "Musical Instruments","Tools & Equipment","Antiques & Collectibles","Other",
];

const SUBCATS: Record<string, string[]> = {
  "Electronics": ["Laptops (MacBook, Windows)","Phones & Smartphones","Tablets & iPads","Desktop Computers","Monitors & Displays","Audio & Headphones","Cameras","Gaming & Consoles","TVs & Home Theater","Other Electronics"],
  "Furniture": ["Sofas & Couches","Tables & Dining","Chairs","Beds & Bedroom","Storage","Desks & Office","Outdoor Furniture","Other Furniture"],
  "Clothing & Accessories": ["Women's Clothing","Men's Clothing","Kids' Clothing","Shoes","Bags & Purses","Jewelry & Watches","Other Accessories"],
  "Home & Garden": ["Kitchen & Dining","Bedding & Bath","Décor","Lighting","Garden Tools","Plants & Pots","Other"],
  "Sports & Outdoors": ["Bicycles","Exercise Equipment","Camping & Hiking","Water Sports","Team Sports","Golf","Other"],
  "Books & Media": ["Books","DVDs & Blu-ray","Music CDs & Vinyl","Video Games","Magazines","Other"],
  "Toys & Games": ["Action Figures","Board Games","LEGO","Dolls","RC & Vehicles","Outdoor Play","Other"],
  "Automotive": ["Car Parts","Motorcycle Parts","Tires & Wheels","Car Electronics","Other"],
  "Musical Instruments": ["Guitars","Keyboards & Pianos","Drums","Brass & Woodwind","DJ Equipment","Other"],
  "Tools & Equipment": ["Power Tools","Hand Tools","Measuring Tools","Welding","Gardening Equipment","Other"],
  "Antiques & Collectibles": ["Antique Furniture","Pottery & Ceramics","Vintage Toys","Coins & Currency","Sports Memorabilia","Other"],
  "Other": ["Miscellaneous"],
};

const CONDITIONS = [
  { value: "new",       label: "New",             desc: "A brand-new, unused, unopened item in its original packaging." },
  { value: "open_box",  label: "Open Box",         desc: "An item in excellent, new condition with no wear. The item may be missing original packaging." },
  { value: "like_new",  label: "Like New",         desc: "An item that looks as if it was just taken out of packaging. No signs of wear." },
  { value: "very_good", label: "Very Good",        desc: "A well-cared-for item that has seen limited use and remains in great condition." },
  { value: "good",      label: "Good",             desc: "An item that has been used but is still in good working condition with minor signs of wear." },
  { value: "acceptable",label: "Acceptable",       desc: "An item that shows significant wear but is still functional." },
  { value: "for_parts", label: "For Parts / Not Working", desc: "An item that may not function as intended, sold for parts or repair." },
];

// ─── Sub-components ───────────────────────────────────────────────────────────
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative flex-shrink-0 rounded-full transition-colors duration-200 focus:outline-none ${checked ? "bg-zinc-900 dark:bg-zinc-100" : "bg-zinc-300 dark:bg-zinc-600"}`}
      style={{ width: 48, height: 26 }}
    >
      <span
        className="absolute top-1 rounded-full bg-white dark:bg-zinc-900 shadow transition-transform duration-200"
        style={{ width: 18, height: 18, left: 4, transform: checked ? "translateX(22px)" : "translateX(0)" }}
      />
    </button>
  );
}

function FloatingInput({
  label, value, onChange, placeholder = "", type = "text", prefix,
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string; prefix?: string;
}) {
  const [focused, setFocused] = useState(false);
  // If a prefix is present, label always stays floated so it doesn't overlap
  const floated = focused || value.length > 0 || !!prefix;
  const id = useId();
  return (
    <div className="relative">
      <div className={`flex items-center border rounded-xl bg-white dark:bg-zinc-900 transition-colors ${focused ? "border-zinc-900 dark:border-zinc-300" : "border-zinc-300 dark:border-zinc-600"}`}>
        {prefix && <span className="pl-3 text-zinc-500 dark:text-zinc-400" style={{ fontSize: 14 }}>{prefix}</span>}
        <input
          id={id}
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={floated ? placeholder : ""}
          className="w-full bg-transparent px-3 pb-2.5 pt-5 text-zinc-900 dark:text-zinc-100 focus:outline-none"
          style={{ fontSize: 14 }}
        />
      </div>
      <label
        htmlFor={id}
        className={`absolute left-3 pointer-events-none transition-all duration-150 ${
          floated
            ? "-top-2 px-1 bg-white dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400"
            : "top-3.5 text-zinc-400 dark:text-zinc-500"
        } ${focused ? "text-zinc-900 dark:text-zinc-100" : ""}`}
        style={{ fontSize: floated ? 11 : 14 }}
      >
        {label}
      </label>
    </div>
  );
}

function FloatingSelect({
  label, value, onChange, options,
}: {
  label: string; value: string; onChange: (v: string) => void; options: string[];
}) {
  const [focused, setFocused] = useState(false);
  const floated = value.length > 0;
  const id = useId();
  return (
    <div className="relative">
      <div className={`border rounded-xl bg-white dark:bg-zinc-900 transition-colors ${focused ? "border-zinc-900 dark:border-zinc-300" : "border-zinc-300 dark:border-zinc-600"}`}>
        <select
          id={id}
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full bg-transparent pl-3 pr-8 pb-2.5 pt-5 text-zinc-900 dark:text-zinc-100 focus:outline-none appearance-none cursor-pointer"
          style={{ fontSize: 14 }}
        >
          {!value && <option value="">Select…</option>}
          {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      </div>
      <label
        htmlFor={id}
        className={`absolute left-3 pointer-events-none transition-all duration-150 ${
          floated
            ? "-top-2 px-1 bg-white dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400"
            : "top-3.5 text-zinc-400 dark:text-zinc-500"
        }`}
        style={{ fontSize: floated ? 11 : 14 }}
      >
        {label}
      </label>
      <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
    </div>
  );
}

function ConditionPicker({
  value, onChange,
}: {
  value: string; onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = CONDITIONS.find(c => c.value === value) ?? CONDITIONS[1];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full text-left border border-zinc-300 dark:border-zinc-600 rounded-xl bg-white dark:bg-zinc-900 px-3 pt-5 pb-2.5 relative"
      >
        <span className="absolute -top-2 left-3 px-1 bg-white dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400" style={{ fontSize: 11 }}>
          Item Condition
        </span>
        <p className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: 14, fontWeight: 500 }}>{selected.label}</p>
        <p className="text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-2" style={{ fontSize: 12, lineHeight: 1.4 }}>{selected.desc}</p>
        <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-1 z-50 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl shadow-xl overflow-hidden">
          {CONDITIONS.map(cond => (
            <button
              key={cond.value}
              type="button"
              onClick={() => { onChange(cond.value); setOpen(false); }}
              className={`w-full text-left px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 border-b border-zinc-100 dark:border-zinc-800 last:border-0 transition-colors ${cond.value === value ? "bg-zinc-50 dark:bg-zinc-800" : ""}`}
            >
              <div className="flex items-center justify-between">
                <p className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: 14, fontWeight: 600 }}>{cond.label}</p>
                {/* TODO: missing LDS token — success/main green has no --lds- entry in tokens.css */}
                {cond.value === value && <div className="w-2 h-2 rounded-full bg-[#009900]" />}
              </div>
              <p className="text-zinc-500 dark:text-zinc-400 mt-0.5" style={{ fontSize: 12 }}>{cond.desc}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function LocationMap() {
  const pinIcon = L.divIcon({
    // TODO: missing LDS token — success/main green (#009900) has no entry in tokens.css
    html: `<div style="display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 3px 8px rgba(0,0,0,0.3));">
      <div style="width:30px;height:30px;border-radius:50%;background:#009900;border:3px solid white;display:flex;align-items:center;justify-content:center;">
        <svg width="12" height="12" viewBox="0 0 17 17" fill="white"><path d="${svgPaths.p2f8af80}"/></svg>
      </div>
      <div style="width:2px;height:7px;background:#009900;"></div>
      <div style="width:5px;height:5px;border-radius:50%;background:#009900;"></div>
    </div>`,
    className: "",
    iconSize: [40, 44],
    iconAnchor: [20, 44],
  });

  return (
    <MapContainer
      center={AUSTIN}
      zoom={13}
      style={{ width: "100%", height: 180, borderRadius: 8 }}
      zoomControl={false}
      scrollWheelZoom={false}
      dragging={false}
    >
      <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
      <Marker position={AUSTIN} icon={pinIcon} />
    </MapContainer>
  );
}

// ─── Preview panel (desktop right col) ───────────────────────────────────────
function PreviewCard({ title, price, category, condition, photos }: {
  title: string; price: string; category: string; condition: string; photos: string[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const cond = CONDITIONS.find(c => c.value === condition);
  const displayPhoto = photos[activeIdx] ?? photos[0];

  return (
    <div className="rounded-xl shadow-sm overflow-hidden" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
      {/* Header */}
      <div className="relative h-28 overflow-hidden bg-zinc-900">
        <img src={imgBg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
        <div className="absolute inset-0 flex items-end px-4 pb-3">
          <img src={imgLogo} alt="LISTYO!" className="h-5 dark:invert" />
        </div>
      </div>

      {/* Photo carousel */}
      {/* primary/SideBarLight → --muted */}
      <div className="relative overflow-hidden" style={{ height: 180, background: "var(--muted)" }}>
        {photos.length > 0 ? (
          <div style={{ display: "contents" }}>
            <img src={displayPhoto} alt="" className="w-full h-full object-cover" />
            {/* Thumbnail strip — cover photo (index 0) is always first */}
            <div
              className="absolute bottom-0 left-0 right-0 flex gap-1 px-2 pb-2 overflow-x-auto"
              style={{ scrollbarWidth: "none" }}
            >
              {photos.map((p, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIdx(i)}
                  className={`flex-shrink-0 rounded overflow-hidden border-2 transition-all ${
                    i === activeIdx ? "border-white scale-105" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                  style={{ width: 34, height: 34 }}
                >
                  <img src={p} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            {activeIdx === 0 && (
              <span className="absolute top-2 left-2 bg-zinc-900/70 text-white rounded px-1.5 py-0.5" style={{ fontSize: 9, fontWeight: 700 }}>Cover</span>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <Camera size={32} className="text-zinc-300 dark:text-zinc-600" />
          </div>
        )}
      </div>

      {/* Details */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <p className="text-zinc-900 dark:text-zinc-100 flex-1" style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.4 }}>
            {title || "Your listing title will appear here…"}
          </p>
          {/* TODO: missing LDS token — success/main green (#009900) has no entry in tokens.css */}
          <p style={{ fontSize: 18, fontWeight: 800, color: "#009900" }}>
            {price ? `$${price}` : "—"}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {category && <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-full px-2.5 py-0.5" style={{ fontSize: 11 }}>{category}</span>}
          {cond && <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-full px-2.5 py-0.5" style={{ fontSize: 11 }}>{cond.label}</span>}
        </div>
        <div className="flex items-center gap-1.5 text-zinc-400 dark:text-zinc-500">
          <svg width="12" height="12" viewBox="0 0 17 17" fill="none"><path d={svgPaths.p2f8af80} fill="currentColor" /></svg>
          <span style={{ fontSize: 12 }}>Austin Metro Area</span>
        </div>
      </div>
    </div>
  );
}

// ─── Main view ────────────────────────────────────────────────────────────────
export function CreateListingView({ onCreateListing }: { onCreateListing?: (listing: any) => void }) {
  const [title,         setTitle        ] = useState("Apple MacBook Pro 2015 15-inch Space Grey laptop w/ accessories - Excellent Condition");
  const [price,         setPrice        ] = useState("");
  const [firmOnPrice,   setFirmOnPrice  ] = useState(false);
  const [category,      setCategory     ] = useState("Electronics");
  const [subcategory,   setSubcategory  ] = useState("Laptops (MacBook, Windows)");
  const [condition,     setCondition    ] = useState("open_box");
  const [brand,         setBrand        ] = useState("Apple");
  const [model,         setModel        ] = useState("Pro 2015");
  const [screenSize,    setScreenSize   ] = useState("15 in");
  const [color,         setColor        ] = useState("Space Grey");
  const [processor,     setProcessor    ] = useState("Intel Core i7 4th Gen.");
  const [hardDrive,     setHardDrive    ] = useState("");
  const [carrier,       setCarrier      ] = useState("");
  const [phoneUnlocked, setPhoneUnlocked] = useState(false);
  const [showMoreSpecs, setShowMoreSpecs] = useState(false);
  const [allowReview,   setAllowReview  ] = useState(false);
  const [showAddress,   setShowAddress  ] = useState(false);
  const [description,   setDescription  ] = useState("");
  const [photos] = useState<string[]>(MACBOOK_PHOTOS);

  const subcatOptions = SUBCATS[category] ?? ["Other"];

  const handleCategoryChange = (c: string) => {
    setCategory(c);
    setSubcategory(SUBCATS[c]?.[0] ?? "");
  };

  const handleSubmit = () => {
    if (!onCreateListing) return;
    const conditionObj = CONDITIONS.find(c => c.value === condition);
    const newListing = {
      id: `user-listing-${Date.now()}`,
      title,
      price: parseFloat(price) || 0,
      description: description || `${brand} ${model} in ${conditionObj?.label || "good"} condition.`,
      images: photos.length > 0 ? photos : [imgPhoto1],
      category: category.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-") as any,
      displayCategory: subcategory,
      location: "Austin, TX",
      distance: "0.1 miles away",
      displayName: "You",
      username: "you",
      avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&crop=face",
      status: "online" as const,
      condition: conditionObj?.label || "Good",
      timeAgo: "Just now",
      likes: 0,
      lat: 30.2672,
      lng: -97.7431,
    };
    onCreateListing(newListing);
  };

  const formContent = (
    <div className="flex flex-col gap-0">

      {/* ── Title ──────────────────────────────────────────────────────────── */}
      <div className="px-5 pt-6 pb-5">
        <h2 className="text-zinc-900 dark:text-zinc-100 mb-4" style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.25 }}>
          What are you listing?
        </h2>
        <textarea
          id="listing-title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          rows={4}
          placeholder="Describe your item in a few words…"
          aria-label="Listing title"
          autoComplete="off"
          className="w-full border border-zinc-300 dark:border-zinc-600 rounded-xl bg-white dark:bg-zinc-900 px-3 py-3 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-900 dark:focus:border-zinc-300 resize-none transition-colors"
          style={{ fontSize: 14, lineHeight: 1.5 }}
        />
        <p className="mt-2 text-zinc-500 dark:text-zinc-400" style={{ fontSize: 12, lineHeight: 1.6 }}>
          Provide item details like brand, model, condition, and color to help us find the right buyers in the Austin metro area.{" "}
          <span className="underline cursor-pointer">See prohibited list</span>,{" "}
          <span className="underline cursor-pointer">recall information</span>,{" "}
          <span className="underline cursor-pointer">avoiding scams</span>.
        </p>
      </div>

      {/* color/border/default → --border */}
      <div style={{ height: 1, backgroundColor: "var(--border)" }} />

      {/* ── Price ──────────────────────────────────────────────────────────── */}
      <div className="px-5 py-5">
        <h3 className="text-zinc-900 dark:text-zinc-100 mb-4" style={{ fontSize: 18, fontWeight: 700 }}>Price</h3>

        {/* Clean price input — no number-spinner, no overlapping label */}
        <div className="border border-zinc-300 dark:border-zinc-600 rounded-xl bg-white dark:bg-zinc-900 flex items-center px-4 transition-colors focus-within:border-zinc-900 dark:focus-within:border-zinc-300" style={{ height: 54 }}>
          <label htmlFor="listing-price" className="text-zinc-500 dark:text-zinc-400 mr-1.5 flex-shrink-0" style={{ fontSize: 20, fontWeight: 400 }}>$</label>
          <input
            id="listing-price"
            type="text"
            inputMode="decimal"
            value={price}
            onChange={e => setPrice(e.target.value.replace(/[^0-9.]/g, ""))}
            placeholder="0.00"
            aria-label="Price in dollars"
            autoComplete="transaction-amount"
            className="flex-1 bg-transparent text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-300 dark:placeholder:text-zinc-600 focus:outline-none"
            style={{ fontSize: 20, fontWeight: 500 }}
          />
        </div>

        <div className="mt-4 flex items-start justify-between gap-4">
          <div>
            <p className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.4 }}>Firm on price</p>
            <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: 13, lineHeight: 1.5 }}>Let potential buyers know you don't want to negotiate the price.</p>
          </div>
          <Toggle checked={firmOnPrice} onChange={setFirmOnPrice} />
        </div>
      </div>

      {/* color/border/default → --border */}
      <div style={{ height: 1, backgroundColor: "var(--border)" }} />

      {/* ── Item Specifics — Required + Recommended side by side ─────────── */}
      <div className="px-5 py-5">
        <h3 className="text-zinc-900 dark:text-zinc-100 mb-5" style={{ fontSize: 18, fontWeight: 700 }}>Item specifics</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">

          {/* Required column */}
          <div>
            <div className="mb-3">
              <p className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: 15, fontWeight: 700 }}>Required</p>
              <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: 13 }}>Buyers need these details to find your item</p>
            </div>
            <div className="flex flex-col gap-3">
              <FloatingSelect label="Category" value={category} onChange={handleCategoryChange} options={CATEGORIES} />
              <FloatingSelect label="Subcategory" value={subcategory} onChange={setSubcategory} options={subcatOptions} />
              <ConditionPicker value={condition} onChange={setCondition} />
              <div className="text-right">
                <span className="text-zinc-400 dark:text-zinc-500 underline cursor-pointer" style={{ fontSize: 12 }}>See definitions</span>
              </div>
            </div>
          </div>

          {/* Recommended column */}
          <div>
            <div className="mb-3">
              <p className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: 15, fontWeight: 700 }}>Recommended</p>
              <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: 13 }}>Buyers frequently search for these details</p>
            </div>
            <div className="flex flex-col gap-3">
              <FloatingInput label="Brand" value={brand} onChange={setBrand} />
              <FloatingInput label="Model" value={model} onChange={setModel} />
              <FloatingInput label="Screen Size" value={screenSize} onChange={setScreenSize} />
              {showMoreSpecs && (
                <div style={{ display: "contents" }}>
                  <FloatingInput label="Color" value={color} onChange={setColor} />
                  <FloatingInput label="Processor" value={processor} onChange={setProcessor} />
                  <FloatingSelect label="Hard Drive Capacity" value={hardDrive} onChange={setHardDrive} options={["128 GB","256 GB","512 GB","1 TB","2 TB"]} />
                  <FloatingSelect label="Storage Type" value="" onChange={() => {}} options={["SSD","HDD","Fusion Drive"]} />
                  <FloatingInput label="Carrier" value={carrier} onChange={setCarrier} />
                  <div className="flex items-center gap-4">
                    <p className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: 15, fontWeight: 700 }}>Phone Unlocked</p>
                    <Toggle checked={phoneUnlocked} onChange={setPhoneUnlocked} />
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => setShowMoreSpecs(s => !s)}
                className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors mt-1"
                style={{ fontSize: 13, fontWeight: 600 }}
              >
                {showMoreSpecs ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                {showMoreSpecs ? "Less recommended" : "More recommended"}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* color/border/default → --border */}
      <div style={{ height: 1, backgroundColor: "var(--border)" }} />

      {/* ── Photos & Video ─────────────────────────────────────────────────── */}
      <div className="px-5 py-5">
        <h3 className="text-zinc-900 dark:text-zinc-100 mb-1" style={{ fontSize: 18, fontWeight: 700 }}>Photos &amp; Video</h3>
        <p className="text-zinc-500 dark:text-zinc-400 mb-3" style={{ fontSize: 12 }}>
          Photos: {photos.length} &nbsp;·&nbsp; Videos: 0
        </p>

        {/* Horizontally scrollable photo strip */}
        <div
          className="flex gap-2.5 overflow-x-auto pb-2 mb-3"
          style={{ scrollbarWidth: "thin", scrollbarColor: "#d4d4d8 transparent" }}
        >
          {photos.map((src, i) => (
            <div
              key={i}
              className="relative flex-shrink-0 rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 group"
              style={{ width: 130, height: 130 }}
            >
              <img src={src} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
              <button className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-zinc-900/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <X size={10} color="white" />
              </button>
              {i === 0 && (
                <span className="absolute bottom-1.5 left-1.5 bg-zinc-900/70 text-white rounded px-1.5 py-0.5" style={{ fontSize: 9, fontWeight: 700 }}>Cover</span>
              )}
            </div>
          ))}

          {/* Add photo button */}
          <button
            className="flex-shrink-0 rounded-xl border-2 border-dashed border-zinc-300 dark:border-zinc-600 flex flex-col items-center justify-center gap-1.5 hover:border-zinc-500 dark:hover:border-zinc-400 transition-colors"
            style={{ width: 130, height: 130 }}
          >
            <Camera size={20} className="text-zinc-400 dark:text-zinc-500" />
            <span className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: 11, fontWeight: 500 }}>Add Photo</span>
          </button>
        </div>

        <p className="text-zinc-500 dark:text-zinc-400 mb-3" style={{ fontSize: 12, lineHeight: 1.5 }}>
          Buyers want to see all details and angles.{" "}
          <span className="underline cursor-pointer">Tips for taking pro photos.</span>
        </p>

        <div className="flex items-center justify-between gap-4">
          <p className="text-zinc-800 dark:text-zinc-200" style={{ fontSize: 14, fontWeight: 600 }}>
            Allow Listyo to review my photos
          </p>
          <Toggle checked={allowReview} onChange={setAllowReview} />
        </div>
      </div>

      {/* color/border/default → --border */}
      <div style={{ height: 1, backgroundColor: "var(--border)" }} />

      {/* ── Pick Up Location ───────────────────────────────────────────────── */}
      <div className="px-5 py-5">
        <h3 className="text-zinc-900 dark:text-zinc-100 mb-3" style={{ fontSize: 18, fontWeight: 700 }}>Pick Up Location</h3>
        <p className="text-zinc-500 dark:text-zinc-400 mb-3" style={{ fontSize: 12, lineHeight: 1.5 }}>
          Buyers prefer to meet at a safe location. Pick the closest intersection.
        </p>

        <button className="w-full flex items-center gap-3 border border-zinc-400 dark:border-zinc-500 rounded-xl px-4 py-3.5 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors mb-3">
          <svg width="18" height="18" viewBox="0 0 22 22" fill="none" className="flex-shrink-0">
            <path d={svgPaths.p20046200} fill="#424242" className="dark:fill-zinc-300" />
          </svg>
          <span className="text-zinc-600 dark:text-zinc-300" style={{ fontSize: 14, fontWeight: 600 }}>Pick a Location</span>
          <ChevronDown size={15} className="ml-auto text-zinc-400" />
        </button>

        <div className="rounded-xl overflow-hidden mb-3">
          <LocationMap />
        </div>

        <div className="flex items-center gap-2 mb-4">
          <svg width="14" height="14" viewBox="0 0 17 17" fill="none">
            <path d={svgPaths.p2f8af80} fill="#424242" className="dark:fill-zinc-300" />
          </svg>
          <span className="text-zinc-600 dark:text-zinc-300" style={{ fontSize: 13 }}>Austin Metro Area</span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <p className="text-zinc-800 dark:text-zinc-200" style={{ fontSize: 14, fontWeight: 600 }}>
            Show address in your listing
          </p>
          <Toggle checked={showAddress} onChange={setShowAddress} />
        </div>
      </div>

      {/* color/border/default → --border */}
      <div style={{ height: 1, backgroundColor: "var(--border)" }} />

      {/* ── Description ────────────────────────────────────────────────────── */}
      <div className="px-5 py-5">
        <h3 className="text-zinc-900 dark:text-zinc-100 mb-4" style={{ fontSize: 18, fontWeight: 700 }}>Description</h3>

        {/* Rich text toolbar — matches the reference image layout */}
        <div className="flex items-center border border-zinc-300 dark:border-zinc-600 rounded-t-xl bg-white dark:bg-zinc-900 overflow-hidden divide-x divide-zinc-200 dark:divide-zinc-700">

          {/* Font family */}
          <div className="relative flex items-center gap-1 px-3 py-2 flex-shrink-0">
            <select
              defaultValue="Arial"
              className="bg-transparent text-zinc-700 dark:text-zinc-300 focus:outline-none cursor-pointer appearance-none"
              style={{ fontSize: 13, paddingRight: 14 }}
            >
              <option>Arial</option>
              <option>Times New Roman</option>
              <option>Helvetica</option>
              <option>Georgia</option>
              <option>Courier New</option>
            </select>
            <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
          </div>

          {/* Font size */}
          <div className="flex items-center gap-0.5 px-2.5 py-2 flex-shrink-0">
            <span className="text-zinc-700 dark:text-zinc-300" style={{ fontSize: 13 }}>13</span>
            <ChevronDown size={11} className="text-zinc-400 ml-0.5" />
          </div>

          {/* Formatting buttons */}
          <div className="flex items-center px-1.5 py-1.5 gap-0.5">
            <button
              type="button"
              aria-label="Bold"
              className="w-7 h-7 flex items-center justify-center rounded text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Bold size={14} strokeWidth={2.5} />
            </button>
            <button
              type="button"
              aria-label="Underline"
              className="w-7 h-7 flex items-center justify-center rounded text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Underline size={14} />
            </button>
            <button
              type="button"
              aria-label="Italic"
              className="w-7 h-7 flex items-center justify-center rounded text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Italic size={14} />
            </button>
            <button
              type="button"
              aria-label="Bullet list"
              className="w-7 h-7 flex items-center justify-center rounded text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <ListIcon size={14} />
            </button>
          </div>
        </div>

        {/* Text area — light grey background to match image */}
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={8}
          placeholder="Write a detailed description of your item."
          className="w-full border border-t-0 border-zinc-300 dark:border-zinc-600 rounded-b-xl bg-zinc-50 dark:bg-zinc-900/50 px-4 py-4 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none resize-none"
          style={{ fontSize: 14, lineHeight: 1.6 }}
        />
      </div>

      {/* color/border/default → --border */}
      <div style={{ height: 1, backgroundColor: "var(--border)" }} />

      {/* ── Legal ──────────────────────────────────────────────────────────── */}
      <div className="px-5 py-4">
        <p className="text-zinc-400 dark:text-zinc-500" style={{ fontSize: 12, lineHeight: 1.6 }}>
          By tapping Continue, you accept the Listyo Terms of Use &amp; Privacy Policy and you take responsibility for the listing and the sale of this item.
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: "var(--background)" }}>

      {/* ── Top bar ─────────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 px-5 py-3.5 flex items-center gap-3" style={{ background: "var(--background)", borderBottom: "1px solid var(--border)" }}>
        <div className="flex-1 min-w-0">
          <p className="text-zinc-900 dark:text-zinc-100" style={{ fontSize: 18, fontWeight: 800 }}>Create Listing</p>
          <div className="flex items-center gap-1 mt-0.5">
            <svg width="12" height="12" viewBox="0 0 17 17" fill="none">
              {/* text/secondary → --text-muted (rgba(0,0,0,0.62) ≈ #757575) */}
              <path d={svgPaths.p2f8af80} fill="var(--text-muted)" />
            </svg>
            <span className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: 12 }}>Austin Metro Area</span>
          </div>
        </div>
      </div>

      {/* ── Content area ──────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden min-h-0">

        {/* ── Form column — centered 600px, scrollable ────────────────────── */}
        <div className="flex-1 overflow-y-auto min-w-0">
          <div className="max-w-[600px] mx-auto">
            {formContent}
            {/* ── Action buttons ──────────────────────────────────────────── */}
            <div className="px-5 pt-4 pb-8 flex flex-col gap-2">
              {/* primary/main → --primary; primary/contrastText → --primary-foreground */}
              <button
                className="w-full rounded-xl flex items-center justify-center transition-colors"
                style={{ height: 48, background: "var(--primary)", color: "var(--primary-foreground)", fontSize: 15, fontWeight: 700 }}
                onClick={handleSubmit}
              >
                Continue
              </button>
              <div className="flex gap-2">
                <button
                  className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors flex items-center justify-center"
                  style={{ height: 42, fontSize: 14, fontWeight: 600 }}
                >
                  Preview
                </button>
                <button
                  className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors flex items-center justify-center"
                  style={{ height: 42, fontSize: 14, fontWeight: 600 }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Preview panel — sticky right column, xl+ only ───────────────── */}
        {/* primary/SideBarLight → --muted; color/border/default → --border */}
        <div className="hidden xl:flex flex-col w-[340px] flex-shrink-0 overflow-y-auto" style={{ background: "var(--muted)", borderLeft: "1px solid var(--border)" }}>
          <div className="p-5 sticky top-0">
            <p className="text-zinc-500 dark:text-zinc-400 mb-3" style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }}>
              Listing Preview
            </p>
            <PreviewCard
              title={title}
              price={price}
              category={category}
              condition={condition}
              photos={photos}
            />
            <div className="mt-4 rounded-xl p-4" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
              <p className="text-zinc-700 dark:text-zinc-300 mb-2" style={{ fontSize: 13, fontWeight: 700 }}>Tips for a great listing</p>
              {[
                "Add at least 5 photos from multiple angles",
                "Set a competitive price to sell faster",
                "Be specific about condition — honesty builds trust",
                "Respond quickly to messages from buyers",
              ].map((tip, i) => (
                <div key={i} className="flex items-start gap-2 mb-2 last:mb-0">
                  {/* TODO: missing LDS token — success/main green (#009900) has no entry in tokens.css */}
                  <div className="w-1.5 h-1.5 rounded-full bg-[#009900] flex-shrink-0 mt-1.5" />
                  <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: 12, lineHeight: 1.5 }}>{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}