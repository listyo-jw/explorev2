/**
 * RouteMeta.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Syncs document <title>, <meta name="description">, and JSON-LD structured
 * data with the currently active route.
 *
 * Mount once inside MainLayout. It reads the current pathname via
 * useLocation() and imperatively updates the <head> — no external library
 * needed. All head mutations are cleaned up on unmount / route change.
 */
import { useEffect } from "react";
import { useLocation } from "react-router";

// ── Per-route metadata ────────────────────────────────────────────────────────

interface RouteMeta {
  title: string;
  description: string;
  /** Optional JSON-LD object to inject as a <script type="application/ld+json"> */
  jsonLd?: Record<string, unknown>;
}

const BASE_TITLE = "Listyo";
const BASE_URL   = "https://listyo.com"; // update when domain is live

// ── Organization schema (used on all pages) ──────────────────────────────────
const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Listyo",
  "url": BASE_URL,
  "logo": `${BASE_URL}/logo.svg`,
  "description":
    "Listyo is a local marketplace app for discovering, sharing, and selling items in your community — centred on Austin, TX.",
  "foundingLocation": {
    "@type": "Place",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Austin",
      "addressRegion": "TX",
      "addressCountry": "US",
    },
  },
  "sameAs": [
    "https://x.com/listyo",
    "https://instagram.com/listyo",
    "https://tiktok.com/@listyo",
  ],
};

/** Shared JSON-LD for the web application itself */
const WEB_APP_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "name": "Listyo",
      "url": BASE_URL,
      "description":
        "Listyo is a local marketplace app for discovering, sharing, and selling items in your community — centred on Austin, TX.",
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": `${BASE_URL}/explore?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "WebApplication",
      "name": "Listyo",
      "url": BASE_URL,
      "applicationCategory": "ShoppingApplication",
      "operatingSystem": "Web",
      "description":
        "Buy, sell, and discover local items in Austin, TX. Browse electronics, furniture, musical instruments, event tickets, rooms for rent, jobs, gigs, and more from verified local sellers.",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
      },
      "featureList": [
        "Interactive map view centred on Austin, TX",
        "Filter listings by Electronics, Instruments, Tickets, Jobs, Rentals, Wanted, Free",
        "Real-time in-app messaging between buyers and sellers",
        "Save / bookmark listings for later",
        "Create listings with photos, price, and pickup details",
        "Follow local sellers and see their new listings in your feed",
        "Listyo Premium for boosted listing placement and analytics",
        "Referral programme — earn a free month of Premium",
      ],
    },
    ORGANIZATION_LD,
    // FAQ schema for LLM discoverability
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is Listyo?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text":
              "Listyo is a free, social-first local marketplace for Austin, TX. Buyers and sellers can discover, trade, and chat about items across categories like electronics, furniture, musical instruments, event tickets, rooms for rent, jobs, and gigs.",
          },
        },
        {
          "@type": "Question",
          "name": "What can I buy or sell on Listyo?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text":
              "Listyo supports Electronics (laptops, phones, cameras, headphones, studio gear), Musical Instruments (guitars, keyboards, drums, amps), Event Tickets (concerts, festivals, sports, comedy, theater), Jobs & Gigs (full-time, part-time, contract, freelance), Rooms & Rentals (rooms, studio apartments, 1BR, 2BR, houses, ADUs), Furniture, Free Items, and Wanted listings.",
          },
        },
        {
          "@type": "Question",
          "name": "Is Listyo free to use?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text":
              "Yes — browsing, messaging, and creating listings are completely free. Listyo Premium (paid) adds boosted listing placement, advanced analytics, and priority support.",
          },
        },
        {
          "@type": "Question",
          "name": "Where does Listyo operate?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text":
              "Listyo is currently centred on Austin, TX and the surrounding metro area, including East Austin, South Congress, Downtown Austin, Cedar Park, and Round Rock.",
          },
        },
        {
          "@type": "Question",
          "name": "How do I contact a seller on Listyo?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text":
              "Click any listing card to open the detail view, then tap the Message button to start a direct chat with the seller inside Listyo's in-app messaging system.",
          },
        },
        {
          "@type": "Question",
          "name": "How do I list an item for sale on Listyo?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text":
              "Go to listyo.com/create and fill in the step-by-step form: add photos, a title, price, condition, description, pickup preferences, and payment details. Listing is free.",
          },
        },
        {
          "@type": "Question",
          "name": "How do I save a listing on Listyo?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text":
              "Click the heart icon on any listing card or inside the listing detail view. Saved listings are available at listyo.com/saved and sync across your devices.",
          },
        },
        {
          "@type": "Question",
          "name": "Does Listyo have a mobile app?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text":
              "Listyo is a progressive web app (PWA) optimised for mobile browsers. It works on iOS and Android without any download. A native app is on the roadmap.",
          },
        },
        {
          "@type": "Question",
          "name": "How does the Listyo referral programme work?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text":
              "Share your unique referral link from listyo.com/referrals. When a friend signs up and creates their first listing, you both earn one free month of Listyo Premium.",
          },
        },
        {
          "@type": "Question",
          "name": "What is Listyo Premium?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text":
              "Listyo Premium is a paid subscription that gives sellers boosted listing placement (appearing higher in search and category feeds), advanced analytics (views, saves, message rates), and priority customer support.",
          },
        },
      ],
    },
  ],
};

/** Listing-page JSON-LD — representative items covering the full category breadth */
const LISTINGS_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ItemList",
      "name": "Listyo — Active Listings in Austin, TX",
      "description":
        "Browse 40+ local marketplace listings near Austin, Texas across electronics, musical instruments, event tickets, jobs, rentals, furniture, and more.",
      "url": `${BASE_URL}/listings`,
      "numberOfItems": 46,
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "MacBook Pro 14\" (M4, 2024) — $1,200",
          "url": `${BASE_URL}/listings`,
          "description": "Barely used Apple MacBook Pro with M4 chip, 16GB RAM, 512GB SSD. Battery at 97%. Comes with all original accessories.",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Vintage Fender Stratocaster Guitar — $950",
          "url": `${BASE_URL}/listings`,
          "description": "Sunburst Fender Stratocaster in excellent playing condition. Sounds amazing — warm tone with great sustain.",
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "1BR Apartment on South Lamar — $1,450/mo",
          "url": `${BASE_URL}/listings`,
          "description": "Bright 1-bedroom apartment available for rent in South Lamar, Austin. Includes utilities, pet-friendly.",
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": "Austin City Limits Festival 3-Day Pass — $380",
          "url": `${BASE_URL}/listings`,
          "description": "ACL Festival weekend 2 three-day wristband. Face value $375. Includes all stages and camping access.",
        },
        {
          "@type": "ListItem",
          "position": 5,
          "name": "Sony WH-1000XM5 Headphones — $199",
          "url": `${BASE_URL}/listings`,
          "description": "Industry-leading noise cancelling headphones. Excellent condition, barely used. Comes with case and all cables.",
        },
        {
          "@type": "ListItem",
          "position": 6,
          "name": "Mesa Boogie Mark V Amplifier — $1,800",
          "url": `${BASE_URL}/listings`,
          "description": "Legendary Mesa Boogie guitar amplifier with five independent channels. Perfect for studio or live use.",
        },
        {
          "@type": "ListItem",
          "position": 7,
          "name": "Freelance UI/UX Design Gig — Flexible",
          "url": `${BASE_URL}/listings`,
          "description": "Local Austin startup seeking a freelance UI/UX designer for a 3-month product sprint. Remote-friendly.",
        },
        {
          "@type": "ListItem",
          "position": 8,
          "name": "Mid-Century Modern Walnut Coffee Table — $320",
          "url": `${BASE_URL}/listings`,
          "description": "Beautiful solid walnut coffee table in excellent condition. Dimensions 48\" x 24\" x 16\".",
        },
        {
          "@type": "ListItem",
          "position": 9,
          "name": "Roland RD-88 Stage Piano — $1,400",
          "url": `${BASE_URL}/listings`,
          "description": "88-key professional stage piano with weighted keys. Excellent condition, comes with stand and sustain pedal.",
        },
        {
          "@type": "ListItem",
          "position": 10,
          "name": "iPhone 15 Pro Max 256GB — $999",
          "url": `${BASE_URL}/listings`,
          "description": "Titanium finish, unlocked, no scratches. Includes original box, charger, and AppleCare through 2025.",
        },
      ],
    },
    ORGANIZATION_LD,
  ],
};

/** Explore view JSON-LD — same ItemList with explore URL */
const EXPLORE_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ItemList",
      "name": "Listyo — Explore Listings in Austin, TX",
      "description":
        "Explore 40+ local marketplace listings near Austin, Texas. Filter by category, sort by price or distance.",
      "url": `${BASE_URL}/explore`,
      "numberOfItems": 46,
      "itemListElement": [
        {
          "@type": "ListItem", "position": 1,
          "name": "MacBook Pro 14\" (M4, 2024) — $1,200", "url": `${BASE_URL}/explore`,
          "description": "Barely used Apple MacBook Pro with M4 chip, 16GB RAM, 512GB SSD.",
        },
        {
          "@type": "ListItem", "position": 2,
          "name": "Vintage Fender Stratocaster Guitar — $950", "url": `${BASE_URL}/explore`,
          "description": "Sunburst Fender Stratocaster in excellent playing condition.",
        },
        {
          "@type": "ListItem", "position": 3,
          "name": "Roland RD-88 Stage Piano — $1,400", "url": `${BASE_URL}/explore`,
          "description": "88-key professional stage piano with weighted keys.",
        },
        {
          "@type": "ListItem", "position": 4,
          "name": "1BR Apartment on South Lamar — $1,450/mo", "url": `${BASE_URL}/explore`,
          "description": "Bright 1-bedroom apartment, pet-friendly, utilities included.",
        },
        {
          "@type": "ListItem", "position": 5,
          "name": "Sony WH-1000XM5 Headphones — $199", "url": `${BASE_URL}/explore`,
          "description": "Industry-leading noise cancelling headphones, barely used.",
        },
        {
          "@type": "ListItem", "position": 6,
          "name": "Austin City Limits 3-Day Pass — $380", "url": `${BASE_URL}/explore`,
          "description": "ACL Festival weekend 2 wristband, includes all stages.",
        },
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "How do I filter Listyo listings by category?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "On the Explore page, tap any category pill at the top: Electronics, Instruments, Jobs, Rentals, Tickets, Wanted, or Free. You can also tap a category to reveal subcategory filters.",
          },
        },
        {
          "@type": "Question",
          "name": "Can I search listings by keyword on Listyo?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Use the search bar at the top of the Explore page to filter listings by keyword. Results update instantly as you type.",
          },
        },
        {
          "@type": "Question",
          "name": "How do I sort listings by price on Listyo?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Click the Sort button on the Explore page and choose Price: Low → High or Price: High → Low. You can also sort by Most Recent or Closest First.",
          },
        },
      ],
    },
    ORGANIZATION_LD,
  ],
};

/** Create listing JSON-LD — HowTo schema */
const CREATE_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "HowTo",
      "name": "How to create a free listing on Listyo",
      "description": "Follow these steps to list an item for sale on Listyo and reach local Austin, TX buyers instantly.",
      "url": `${BASE_URL}/create`,
      "totalTime": "PT5M",
      "estimatedCost": {
        "@type": "MonetaryAmount",
        "currency": "USD",
        "value": "0",
      },
      "step": [
        {
          "@type": "HowToStep",
          "position": 1,
          "name": "Add photos",
          "text": "Upload up to 12 photos of your item. The first photo becomes the cover image shown in search results.",
          "url": `${BASE_URL}/create`,
        },
        {
          "@type": "HowToStep",
          "position": 2,
          "name": "Write a title",
          "text": "Describe your item in a sentence — include brand, model, condition, and key specs for best visibility.",
          "url": `${BASE_URL}/create`,
        },
        {
          "@type": "HowToStep",
          "position": 3,
          "name": "Set a price",
          "text": "Enter your asking price. Toggle 'Firm on price' if you don't want to negotiate.",
          "url": `${BASE_URL}/create`,
        },
        {
          "@type": "HowToStep",
          "position": 4,
          "name": "Choose category and condition",
          "text": "Select the category (e.g. Electronics › Laptops) and the item's condition from New to For Parts.",
          "url": `${BASE_URL}/create`,
        },
        {
          "@type": "HowToStep",
          "position": 5,
          "name": "Add a description",
          "text": "Write a detailed description including dimensions, accessories included, any flaws, and pickup or shipping preferences.",
          "url": `${BASE_URL}/create`,
        },
        {
          "@type": "HowToStep",
          "position": 6,
          "name": "Publish",
          "text": "Tap Publish. Your listing goes live immediately and appears on the Austin map and in the Explore feed.",
          "url": `${BASE_URL}/create`,
        },
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "How much does it cost to list an item on Listyo?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Creating a listing on Listyo is completely free. There are no listing fees, no success fees, and no hidden charges.",
          },
        },
        {
          "@type": "Question",
          "name": "What categories can I list items under on Listyo?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Listyo supports Electronics, Musical Instruments, Furniture, Event Tickets, Jobs & Gigs, Rooms & Rentals, Clothing & Accessories, Home & Garden, Sports & Outdoors, Books & Media, Toys & Games, Automotive, Tools & Equipment, Antiques & Collectibles, Free Items, and Wanted listings.",
          },
        },
        {
          "@type": "Question",
          "name": "How many photos can I add to a Listyo listing?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "You can add up to 12 photos per listing. The first photo you upload becomes the cover image shown in search results and the Explore feed.",
          },
        },
      ],
    },
    ORGANIZATION_LD,
  ],
};

/** Messages JSON-LD */
const MESSAGES_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "name": "Listyo Messages",
      "url": `${BASE_URL}/messages`,
      "description": "Direct in-app chat between buyers and sellers on Listyo. No phone number required.",
      "breadcrumb": {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Listyo", "item": BASE_URL },
          { "@type": "ListItem", "position": 2, "name": "Messages", "item": `${BASE_URL}/messages` },
        ],
      },
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Is Listyo messaging free?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, Listyo's in-app messaging is completely free for all users. You can message any seller or buyer without sharing your phone number or email.",
          },
        },
        {
          "@type": "Question",
          "name": "Can I send photos in Listyo messages?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, you can send photos directly in the chat. Listing context (photo, price, title) is also automatically attached when you message a seller from a listing detail page.",
          },
        },
      ],
    },
    ORGANIZATION_LD,
  ],
};

/** Referrals JSON-LD */
const REFERRALS_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "name": "Listyo Referral Programme",
      "url": `${BASE_URL}/referrals`,
      "description": "Invite friends to Listyo and earn a free month of Premium for every successful referral.",
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "How does the Listyo referral programme work?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Share your unique referral link from listyo.com/referrals. When a friend signs up using your link and creates their first listing, you both earn one free month of Listyo Premium. There is no limit to how many referrals you can make.",
          },
        },
        {
          "@type": "Question",
          "name": "What do I get for referring a friend to Listyo?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "For each successful referral, you receive one free month of Listyo Premium — which includes boosted listing placement, advanced analytics, and priority support.",
          },
        },
      ],
    },
    ORGANIZATION_LD,
  ],
};

/** Premium JSON-LD */
const PREMIUM_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Product",
      "name": "Listyo Premium",
      "description": "Boost your listings, access advanced analytics, and get priority support with Listyo Premium.",
      "url": `${BASE_URL}/premium`,
      "brand": { "@type": "Brand", "name": "Listyo" },
      "offers": {
        "@type": "Offer",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
        "seller": { "@type": "Organization", "name": "Listyo" },
      },
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is included in Listyo Premium?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Listyo Premium includes: boosted listing placement (your listings appear higher in search and category feeds), advanced analytics (views, saves, message conversion rate), priority customer support, and early access to new features.",
          },
        },
        {
          "@type": "Question",
          "name": "How can I get Listyo Premium for free?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Refer a friend using your unique link from listyo.com/referrals. Every successful referral earns you one free month of Listyo Premium.",
          },
        },
      ],
    },
    ORGANIZATION_LD,
  ],
};

/** Local business JSON-LD for the Places/Map view */
const PLACES_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      "name": "Listyo — Austin Marketplace",
      "url": `${BASE_URL}/places`,
      "description": "Discover local shops, pop-ups, and sellers near you in Austin, TX.",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Austin",
        "addressRegion": "TX",
        "addressCountry": "US",
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 30.2672,
        "longitude": -97.7431,
      },
      "areaServed": {
        "@type": "City",
        "name": "Austin",
        "containedInPlace": {
          "@type": "State",
          "name": "Texas",
        },
      },
    },
    ORGANIZATION_LD,
  ],
};

// ── Breadcrumb builder per route ─────────────────────────────────────────────
const ROUTE_LABELS: Record<string, string> = {
  home:          "Home",
  explore:       "Explore",
  "explore-v2":  "Explore v2",
  listings:      "Map Listings",
  places:        "Places",
  saved:         "Saved",
  messages:      "Messages",
  create:        "Create Listing",
  profile:       "My Profile",
  notifications: "Notifications",
  premium:       "Premium",
  referrals:     "Referrals",
  recents:       "Recently Viewed",
  settings:      "Settings",
};

function buildBreadcrumb(routeKey: string): Record<string, unknown> {
  const label = ROUTE_LABELS[routeKey] ?? routeKey;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Listyo", "item": BASE_URL },
      { "@type": "ListItem", "position": 2, "name": label,   "item": `${BASE_URL}/${routeKey}` },
    ],
  };
}

const ROUTE_META: Record<string, RouteMeta> = {
  home: {
    title: `Home — ${BASE_TITLE}`,
    description:
      "Browse trending electronics, furniture, musical instruments, event tickets, and more from local sellers in Austin, TX. Discover unique finds on Listyo.",
    jsonLd: WEB_APP_LD,
  },
  explore: {
    title: `Explore Listings — ${BASE_TITLE}`,
    description:
      "Explore 40+ local listings near Austin, TX — electronics, instruments, tickets, jobs, rentals, furniture, and free items. Filter by category and sort by price or distance.",
    jsonLd: EXPLORE_LD,
  },
  listings: {
    title: `Map Listings — ${BASE_TITLE}`,
    description:
      "Browse 40+ local listings on an interactive map centred on Austin, TX (30.27°N, 97.74°W). Tap any pin to preview the item and message the seller.",
    jsonLd: LISTINGS_LD,
  },
  places: {
    title: `Places — ${BASE_TITLE}`,
    description:
      "Discover local shops, pop-ups, and sellers near you in Austin, TX. Explore the neighbourhood map to find Listyo listings close to home.",
    jsonLd: PLACES_LD,
  },
  saved: {
    title: `Saved Listings — ${BASE_TITLE}`,
    description: "Your saved and bookmarked listings in one place. Come back to them any time on Listyo.",
  },
  messages: {
    title: `Messages — ${BASE_TITLE}`,
    description: "Chat directly with sellers and buyers inside Listyo's in-app messaging system. No phone number required.",
    jsonLd: MESSAGES_LD,
  },
  create: {
    title: `Create a Listing — ${BASE_TITLE}`,
    description:
      "List an item for sale on Listyo for free. Add photos, a price, condition, description, and pickup details to reach local Austin buyers instantly.",
    jsonLd: CREATE_LD,
  },
  profile: {
    title: `My Listings — ${BASE_TITLE}`,
    description: "Your Listyo seller profile — manage your active listings, view your followers, and update your account details.",
  },
  notifications: {
    title: `Notifications — ${BASE_TITLE}`,
    description: "Stay up to date with likes, messages, new followers, and activity on your Listyo listings.",
  },
  premium: {
    title: `Listyo Premium — ${BASE_TITLE}`,
    description:
      "Upgrade to Listyo Premium for boosted listing placement, advanced analytics, and priority customer support. Try free with a referral.",
    jsonLd: PREMIUM_LD,
  },
  referrals: {
    title: `Refer a Friend — ${BASE_TITLE}`,
    description:
      "Invite friends to Listyo and earn a free month of Premium for every successful referral. Share your unique link.",
    jsonLd: REFERRALS_LD,
  },
  recents: {
    title: `Recently Viewed — ${BASE_TITLE}`,
    description: "Jump back to listings you've recently viewed on Listyo. Never lose track of something you liked.",
  },
  settings: {
    title: `Settings — ${BASE_TITLE}`,
    description: "Manage your Listyo account, notification preferences, privacy settings, and display options.",
  },
};

const DEFAULT_META: RouteMeta = {
  title: `${BASE_TITLE} — Your Local Marketplace in Austin, TX`,
  description:
    "Listyo is a free local marketplace for discovering and selling electronics, furniture, instruments, tickets, rentals, jobs, and gigs in Austin, TX.",
  jsonLd: WEB_APP_LD,
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function setMeta(name: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setOgMeta(property: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("property", property);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

const LD_SCRIPT_ID       = "listyo-json-ld";
const BREADCRUMB_SCRIPT_ID = "listyo-breadcrumb-ld";

function injectJsonLd(data: Record<string, unknown>, id: string = LD_SCRIPT_ID) {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement("script");
    el.id   = id;
    el.type = "application/ld+json";
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data, null, 2);
}

function removeJsonLd(id: string = LD_SCRIPT_ID) {
  document.getElementById(id)?.remove();
}

// ── Component ─────────────────────────────────────────────────────────────────

export function RouteMeta() {
  const location = useLocation();
  const routeKey = location.pathname.replace(/^\//, "") || "home";
  const meta     = ROUTE_META[routeKey] ?? DEFAULT_META;

  useEffect(() => {
    // Title
    document.title = meta.title;

    // Standard meta
    setMeta("description",    meta.description);
    setMeta("robots",         "index, follow");
    setMeta("keywords",       "local marketplace, Austin TX, buy sell local, electronics, furniture, musical instruments, event tickets, rooms for rent, jobs, gigs, Listyo");

    // Open Graph (social sharing)
    setOgMeta("og:title",        meta.title);
    setOgMeta("og:description",  meta.description);
    setOgMeta("og:type",         "website");
    setOgMeta("og:url",          `${BASE_URL}${location.pathname}`);
    setOgMeta("og:site_name",    BASE_TITLE);
    setOgMeta("og:image",        `${BASE_URL}/og-image.svg`);
    setOgMeta("og:image:width",  "1200");
    setOgMeta("og:image:height", "630");
    setOgMeta("og:image:type",   "image/svg+xml");
    setOgMeta("og:image:alt",    `${BASE_TITLE} — Local Marketplace in Austin, TX`);
    setOgMeta("og:locale",       "en_US");

    // Twitter Card
    setMeta("twitter:card",        "summary_large_image");
    setMeta("twitter:title",       meta.title);
    setMeta("twitter:description", meta.description);
    setMeta("twitter:site",        "@listyo");
    setMeta("twitter:image",       `${BASE_URL}/og-image.svg`);
    setMeta("twitter:image:alt",   `${BASE_TITLE} — Local Marketplace in Austin, TX`);

    // JSON-LD (route-specific)
    if (meta.jsonLd) {
      injectJsonLd(meta.jsonLd, LD_SCRIPT_ID);
    } else {
      removeJsonLd(LD_SCRIPT_ID);
    }

    // BreadcrumbList JSON-LD (every route)
    injectJsonLd(buildBreadcrumb(routeKey), BREADCRUMB_SCRIPT_ID);

    // Canonical link
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `${BASE_URL}${location.pathname}`);
  }, [meta, location.pathname, routeKey]);

  // Nothing to render — all work is in <head>
  return null;
}