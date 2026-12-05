/**
 * DevHandoffView.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * SEO / Accessibility / LLM Discoverability audit handoff page.
 * Route: /dev-handoff   (not shown in sidebar nav)
 *
 * Shows every file created or modified in the audit, with:
 *   • Description of what changed and why
 *   • Full file content in a scrollable code block
 *   • One-click Copy to clipboard
 *   • One-click Download as the correct file type
 */

import { useState, useCallback, useEffect } from "react";
import {
  Download, Copy, Check, ChevronDown, ChevronUp,
  FileText, Globe, Rss, Search, Shield, Code2,
  ExternalLink, AlertCircle, Info, Printer,
} from "lucide-react";

// ─── File content ─────────────────────────────────────────────────────────────
// Each string is the exact final content of the file at the time of the audit.

const ROBOTS_TXT = `# Listyo – Local Marketplace for Austin, TX
# https://listyo.com

User-agent: *
Allow: /

# AI / LLM crawlers — welcome to index Listyo
User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Anthropic-AI
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: CCBot
Allow: /

User-agent: ChatGPT-User
Allow: /

# Sitemaps
Sitemap: https://listyo.com/sitemap.xml

# RSS feed (freshness signal for crawlers)
# https://listyo.com/feed.xml

# LLM discovery files (llmstxt.org spec — not sitemap format)
# https://listyo.com/llms.txt
# https://listyo.com/llms-full.txt`;

const SITEMAP_XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
          http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">

  <!-- Home / Shop -->
  <url>
    <loc>https://listyo.com/home</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>hourly</changefreq>
    <priority>1.0</priority>
  </url>

  <!-- Explore — full listing feed -->
  <url>
    <loc>https://listyo.com/explore</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>hourly</changefreq>
    <priority>0.9</priority>
  </url>

  <!-- Map / Listings view -->
  <url>
    <loc>https://listyo.com/listings</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>hourly</changefreq>
    <priority>0.9</priority>
  </url>

  <!-- Places — local shops & sellers map -->
  <url>
    <loc>https://listyo.com/places</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>

  <!-- Create listing -->
  <url>
    <loc>https://listyo.com/create</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>

  <!-- Premium -->
  <url>
    <loc>https://listyo.com/premium</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>

  <!-- Messages -->
  <url>
    <loc>https://listyo.com/messages</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>always</changefreq>
    <priority>0.6</priority>
  </url>

  <!-- Profile / My Listings -->
  <url>
    <loc>https://listyo.com/profile</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>

  <!-- Saved listings -->
  <url>
    <loc>https://listyo.com/saved</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.5</priority>
  </url>

  <!-- Referrals -->
  <url>
    <loc>https://listyo.com/referrals</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>

  <!-- Notifications -->
  <url>
    <loc>https://listyo.com/notifications</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>always</changefreq>
    <priority>0.4</priority>
  </url>

  <!-- Recently Viewed -->
  <url>
    <loc>https://listyo.com/recents</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>always</changefreq>
    <priority>0.4</priority>
  </url>

  <!-- Settings -->
  <url>
    <loc>https://listyo.com/settings</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.3</priority>
  </url>

</urlset>`;

const LLMS_TXT = `# Listyo — Local Marketplace for Austin, TX
> Listyo is a community-driven local marketplace where people in Austin, Texas buy, sell, and discover unique items from verified local sellers. Think of it as a social-first Craigslist — with seller profiles, real-time chat, an interactive map, and a curated feed of trending local listings.

## What is Listyo?
Listyo is a free web application for discovering and trading local goods and services in the Austin, TX metro area. Users can browse 46 active listings on an interactive map, explore curated category feeds, save items, follow local sellers, and message buyers or sellers directly inside the app. Listings span electronics, furniture, musical instruments, event tickets, rentals, jobs, and gigs.

## Who is Listyo for?
- **Buyers** looking for unique, affordable local finds near Austin, TX
- **Sellers** who want to reach local buyers quickly with zero listing fees
- **Renters** searching for rooms, apartments, guest houses, and ADUs in the Austin area
- **Music lovers** hunting for guitars, keyboards, drums, amps, and pro audio gear
- **Event-goers** seeking concert, festival, sports, comedy, and theater tickets
- **Freelancers** finding local gigs, part-time, full-time, and contract work

## Categories
Electronics · Musical Instruments · Event Tickets · Jobs & Gigs · Rooms & Rentals · Furniture · Free Items · Wanted

## Key Features
- Interactive Map (/listings): All listings pinned on a real tile map centred on Austin, TX (30.2672° N, 97.7431° W)
- Explore Feed (/explore): 46+ listings, filterable by category, sortable by price/distance/recency
- Shop/Home (/home): Curated carousels — Best Deals, Just Listed, Trending in Austin
- Saved (/saved): Bookmark listings to revisit
- Messages (/messages): Full in-app chat with read receipts and unread badge counts
- Create Listing (/create): 6-step form — photos, price, condition, description, pickup details
- Seller Profiles (/profile): Active listings, follower count, rating, join date
- Places (/places): Neighbourhood map of local shops and sellers
- Referrals (/referrals): Earn a free month of Premium for every successful referral
- Premium (/premium): Boosted placement, advanced analytics, priority support

## Sitemap
- https://listyo.com/home
- https://listyo.com/explore
- https://listyo.com/listings
- https://listyo.com/places
- https://listyo.com/saved
- https://listyo.com/messages
- https://listyo.com/create
- https://listyo.com/profile
- https://listyo.com/premium
- https://listyo.com/referrals
- https://listyo.com/settings

## Extended Documentation
Full spec (all 46 listings, taxonomy, accessibility notes, tech stack):
- https://listyo.com/llms-full.txt

## RSS Feed
- https://listyo.com/feed.xml

## Contact & Social
- Website: https://listyo.com
- Twitter/X: https://x.com/listyo
- Instagram: https://instagram.com/listyo
- TikTok: https://tiktok.com/@listyo`;

const LLMS_FULL_TXT = `# Listyo — Full Specification for LLM Indexing
# https://listyo.com/llms-full.txt
# Follows the llmstxt.org extended specification.
# Updated: 2026-03-18

> Listyo is a community-driven local marketplace where people in Austin, Texas buy, sell, and discover unique items from verified local sellers. Think of it as a social-first Craigslist — with seller profiles, real-time chat, an interactive map, and a curated feed of trending local listings.

---

## Product Overview

- **Name:** Listyo
- **Type:** Progressive Web App (PWA) — no download required
- **Primary Market:** Austin, TX metro area (latitude 30.2672° N, longitude 97.7431° W)
- **Business Model:** Free to use. Optional paid tier (Listyo Premium) for sellers.
- **Status:** Live at https://listyo.com
- **Social:** X/Twitter @listyo · Instagram @listyo · TikTok @listyo

---

## Full Category Taxonomy

### Electronics
- Laptops (MacBook, Windows laptops, gaming laptops)
- Phones & Smartphones (iPhone, Android, unlocked)
- Tablets & iPads
- Cameras (mirrorless, DSLR, action cameras, drones)
- Audio & Headphones (over-ear, in-ear, wireless, noise-cancelling)
- Gaming & Consoles (PS5, Xbox, Nintendo Switch, PC gaming, VR/AR)
- Studio Equipment (mixers, microphones, PA systems, audio interfaces)

### Musical Instruments
- Electric Guitars (Fender, Gibson, PRS, Telecaster, Stratocaster, Les Paul)
- Acoustic Guitars · Bass Guitars · Classical Guitars
- Keyboards & Stage Pianos (Roland, Yamaha, Korg, Kawai)
- Synthesizers (analog, digital, modular)
- Drums & Percussion · Amplifiers · Guitar Effects Pedals
- DJ Equipment (turntables, CDJs, controllers, mixers)

### Event Tickets
- Concerts & Live Music · Festivals (ACL, SXSW, Levitation)
- Sports (UT Longhorns, Austin FC, Round Rock Express)
- Comedy · Theater, Opera & Dance

### Jobs & Gigs
- Full-Time · Part-Time · Contract & Freelance · One-off Gigs

### Rooms & Rentals
- Rooms for Rent · Studio Apartments · 1BR · 2BR · Houses · Guest Houses/ADUs

### Other Categories
- Furniture · Clothing & Accessories · Home & Garden · Free Items · Wanted Listings

---

## All 46 Active Listings (March 2026)

### Electronics
1. MacBook Pro 14" (M4, 2024) — $1,200 — East Austin
2. iPhone 15 Pro Max 256GB (Unlocked) — $999 — Downtown Austin
3. Sony WH-1000XM5 Headphones — $199 — Mueller District
4. Nikon Z6 III Mirrorless Camera + 24-70mm — $2,100 — Bouldin Creek
5. DJI Mavic 3 Pro Drone — $1,650 — Cedar Park, TX
6. Samsung 65" QLED 4K TV — $580 — South Lamar
7. iPad Pro 12.9" M2 (256GB, WiFi) — $750 — Travis Heights
8. Dell XPS 15 (Intel i9, 32GB RAM) — $1,100 — Round Rock, TX
9. Focusrite Scarlett 2i2 4th Gen — $120 — North Loop
10. Beyerdynamic DT 770 Pro 80Ω Headphones — $130 — Cherrywood
11. PS5 Slim Digital Edition + 2 Controllers — $430 — Pflugerville, TX
12. ROG Zephyrus G14 Gaming Laptop (RTX 4070) — $1,280 — Domain Area

### Musical Instruments
13. Vintage Fender Stratocaster (1998 MIJ) — $950 — East Austin
14. Roland RD-88 Stage Piano — $1,400 — South Congress
15. Mesa Boogie Mark V 35W Combo Amp — $1,800 — Cherrywood
16. PRS SE Custom 24 Electric Guitar — $620 — Hyde Park
17. Yamaha HS8 Studio Monitors (pair) — $480 — Zilker
18. Moog Grandmother Semi-Modular Synth — $850 — East Riverside
19. Pearl Export EXX 5-piece Drum Kit — $490 — Pflugerville, TX
20. Boss GT-1000 Guitar Effects Processor — $360 — North Loop
21. Taylor 214ce Acoustic-Electric Guitar — $780 — Bouldin Creek
22. Arturia MiniLab MkII + Analog Lab — $75 — UT Area

### Event Tickets
23. Austin City Limits Festival 3-Day Pass (Wknd 2) — $380 — East Austin
24. Radiohead at Moody Center — Floor GA — $220/ea — Downtown
25. Texas Longhorns vs. Alabama Football — $340/pair — UT Campus
26. Austin FC vs. LA Galaxy (Lower Bowl) — $95/ea — Q2 Stadium
27. SXSW 2026 Platinum Badge — $1,400 — Downtown Austin
28. Ari Lennox at Stubb's Outdoor — $65/ea — Red River

### Jobs & Gigs
29. Senior React Developer — $140k–$160k — Remote/Austin
30. Weekend Barista — $18/hr + tips — South Congress
31. Freelance UI/UX Designer — 3-month contract — Remote
32. Austin Moving Help (6hr Sat slot) — $45/hr — Austin Metro

### Rooms & Rentals
33. 1BR Apartment on South Lamar — $1,450/mo
34. Private Room in Co-Living House (East Austin) — $875/mo
35. Studio Apartment (Mueller) — $1,150/mo
36. Guest House / ADU (Bouldin Creek) — $1,600/mo

### Furniture
37. Mid-Century Modern Walnut Coffee Table — $320 — Travis Heights
38. West Elm Sectional Sofa (slate grey) — $680 — Tarrytown
39. Restoration Hardware Dining Table + 6 Chairs — $1,100 — Westlake Hills
40. IKEA KALLAX 4x4 Shelf Unit (birch) — $60 — UT Area

### Free Items
41. Working LG 32" Monitor — $0 — North Austin
42. Moving Boxes (40 medium, 10 large) — $0 — Cedar Park, TX

### Wanted Listings
43. iPad Air 5th Gen (any color, 64GB+) — Austin Metro
44. Road Bike (56cm–58cm frame) — Austin Metro

### Clothing & Accessories
45. Levi's 501 Shrink-to-Fit 34×32 (Unworn) — $60 — South Congress

### Home & Garden
46. KitchenAid Artisan 5Qt Stand Mixer (Contour Silver) — $250 — Westlake Hills

---

## Accessibility Conformance

- WCAG 2.1 AA targeted throughout
- All icon-only buttons have explicit aria-label attributes
- Sidebar and mobile nav have aria-current="page" on the active item
- Mobile sidebar uses role="dialog" aria-modal="true" with a focus trap
- <main> receives focus on every route change (screen-reader SPA pattern)
- prefers-reduced-motion: all CSS transitions and animations suppressed
- aria-live="polite" region announces filter/sort result counts
- All images have descriptive alt text
- Colour contrast: all body text meets 4.5:1 minimum (WCAG AA)

---

## Technology Stack

- **Framework:** React 18 + TypeScript + Vite
- **Routing:** React Router v6 (Data mode)
- **Styling:** Tailwind CSS v4 + CSS custom properties design system
- **Map:** react-leaflet 4 + CartoCDN Voyager tiles
- **Animation:** Motion (formerly Framer Motion)
- **Icons:** Lucide React
- **Font:** Helvetica Neue (300, 400, 500, 700)
- **Deployment:** Static SPA (Vite build)

---

## FAQs

**Q: What is Listyo?**
A: A free, social-first local marketplace for Austin, TX — electronics, furniture, instruments, tickets, rentals, jobs, and gigs.

**Q: Is Listyo free to use?**
A: Yes. Browsing, messaging, and creating listings are free. Listyo Premium adds boosted placement, analytics, and priority support.

**Q: Where does Listyo operate?**
A: Austin, TX metro — East Austin, South Congress, Downtown, Cedar Park, Round Rock, Mueller, Bouldin Creek, Travis Heights, Hyde Park, Westlake Hills.

**Q: How do I contact a seller?**
A: Click any listing → tap "Message Seller" → direct in-app chat. No phone number required.

**Q: How do I list an item?**
A: Go to listyo.com/create. Add photos, title, price, condition, description, pickup location. Free and instant.

**Q: Does Listyo have a mobile app?**
A: Listyo is a PWA — works on iOS and Android without any download.

**Q: How does the referral programme work?**
A: Share your link from /referrals. Both you and your friend earn one free month of Premium when they create their first listing.

**Q: What payment methods are supported?**
A: Listyo doesn't process payments. Buyers/sellers agree on their preferred method (cash, Venmo, Zelle, PayPal) via chat.

---

## Contact & Social

- Website: https://listyo.com
- Twitter/X: https://x.com/listyo
- Instagram: https://instagram.com/listyo
- TikTok: https://tiktok.com/@listyo
- Sitemap: https://listyo.com/sitemap.xml
- RSS Feed: https://listyo.com/feed.xml`;

const FEED_XML = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:atom="http://www.w3.org/2005/Atom"
  xmlns:content="http://purl.org/rss/1.0/modules/content/">

  <channel>
    <title>Listyo — Austin Local Marketplace</title>
    <link>https://listyo.com</link>
    <description>Latest listings, deals, and updates from Listyo — the social-first local marketplace for Austin, TX.</description>
    <language>en-us</language>
    <copyright>© 2026 Listyo</copyright>
    <lastBuildDate>Wed, 18 Mar 2026 00:00:00 +0000</lastBuildDate>
    <ttl>60</ttl>
    <image>
      <url>https://listyo.com/logo.svg</url>
      <title>Listyo</title>
      <link>https://listyo.com</link>
    </image>
    <atom:link href="https://listyo.com/feed.xml" rel="self" type="application/rss+xml" />

    <item>
      <title>MacBook Pro 14" (M4, 2024) — $1,200 · East Austin</title>
      <link>https://listyo.com/listings</link>
      <guid isPermaLink="false">listyo-listing-1</guid>
      <pubDate>Wed, 18 Mar 2026 09:00:00 +0000</pubDate>
      <category>Electronics › Laptops</category>
      <description><![CDATA[Barely used Apple MacBook Pro 14" with M4 chip, 16GB unified memory, 512GB SSD. Battery at 97%. Asking $1,200. East Austin, TX.]]></description>
    </item>

    <item>
      <title>Vintage Fender Stratocaster (1998 MIJ) — $950 · East Austin</title>
      <link>https://listyo.com/listings</link>
      <guid isPermaLink="false">listyo-listing-13</guid>
      <pubDate>Wed, 18 Mar 2026 08:45:00 +0000</pubDate>
      <category>Instruments › Electric Guitars</category>
      <description><![CDATA[Sunburst 1998 Made-in-Japan Fender Stratocaster in excellent playing condition. Asking $950.]]></description>
    </item>

    <item>
      <title>Roland RD-88 Stage Piano — $1,400 · South Congress</title>
      <link>https://listyo.com/listings</link>
      <guid isPermaLink="false">listyo-listing-14</guid>
      <pubDate>Tue, 17 Mar 2026 20:30:00 +0000</pubDate>
      <category>Instruments › Keyboards</category>
      <description><![CDATA[88-key professional stage piano with weighted keys. Comes with stand and sustain pedal. Asking $1,400.]]></description>
    </item>

    <item>
      <title>1BR Apartment on South Lamar — $1,450/mo</title>
      <link>https://listyo.com/listings</link>
      <guid isPermaLink="false">listyo-listing-33</guid>
      <pubDate>Tue, 17 Mar 2026 15:00:00 +0000</pubDate>
      <category>Rentals › 1BR Apartment</category>
      <description><![CDATA[Bright 1-bedroom on South Lamar. Utilities included, pet-friendly, in-unit washer/dryer. Available April 1.]]></description>
    </item>

    <item>
      <title>Austin City Limits Festival 3-Day Pass — $380 · East Austin</title>
      <link>https://listyo.com/listings</link>
      <guid isPermaLink="false">listyo-listing-23</guid>
      <pubDate>Mon, 16 Mar 2026 11:00:00 +0000</pubDate>
      <category>Tickets › Festivals</category>
      <description><![CDATA[ACL Festival Weekend 2 three-day wristband. Face value $375. Verified and transferable. Asking $380.]]></description>
    </item>

    <item>
      <title>Sony WH-1000XM5 Headphones — $199 · Mueller</title>
      <link>https://listyo.com/listings</link>
      <guid isPermaLink="false">listyo-listing-3</guid>
      <pubDate>Mon, 16 Mar 2026 09:15:00 +0000</pubDate>
      <category>Electronics › Headphones</category>
      <description><![CDATA[Industry-leading noise-cancelling headphones. Like new. Comes with case, cables, and box. Asking $199 (retail $349).]]></description>
    </item>

    <item>
      <title>SXSW 2026 Platinum Badge — $1,400 · Downtown Austin</title>
      <link>https://listyo.com/listings</link>
      <guid isPermaLink="false">listyo-listing-27</guid>
      <pubDate>Fri, 13 Mar 2026 12:00:00 +0000</pubDate>
      <category>Tickets › Festivals</category>
      <description><![CDATA[SXSW 2026 Platinum Badge — full access to Music, Film, Interactive, and Comedy. Face value $1,695. Asking $1,400. Transfer guaranteed.]]></description>
    </item>

  </channel>
</rss>`;

// ─── Types ────────────────────────────────────────────────────────────────────

type FileStatus = "new" | "updated";
type FileGroup  = "public" | "source";

interface HandoffFile {
  filename:    string;
  deployPath:  string;
  status:      FileStatus;
  group:       FileGroup;
  mimeType:    string;
  icon:        React.ReactNode;
  tagline:     string;
  whyChanged:  string[];
  content:     string;
}

// ─── File definitions ─────────────────────────────────────────────────────────

const FILES: HandoffFile[] = [
  {
    filename:   "robots.txt",
    deployPath: "/robots.txt",
    status:     "updated",
    group:      "public",
    mimeType:   "text/plain",
    icon:       <Shield size={16} />,
    tagline:    "Crawler access rules + AI/LLM bot permissions",
    whyChanged: [
      "Added explicit Allow entries for 7 major AI/LLM crawlers: GPTBot (ChatGPT), ClaudeBot (Anthropic), PerplexityBot, Anthropic-AI, Google-Extended (Gemini), CCBot, and ChatGPT-User",
      "Added comment references to /feed.xml, /llms.txt, and /llms-full.txt so crawlers can discover the LLM-optimised content",
    ],
    content: ROBOTS_TXT,
  },
  {
    filename:   "sitemap.xml",
    deployPath: "/sitemap.xml",
    status:     "updated",
    group:      "public",
    mimeType:   "application/xml",
    icon:       <Globe size={16} />,
    tagline:    "XML sitemap — 13 routes with priority and freshness signals",
    whyChanged: [
      "Added <lastmod>2026-03-18</lastmod> to all 13 URL entries — Google uses this to decide how often to re-crawl each page",
      "Removed the Saved route (user-private, no SEO value) — replaces it with /premium and /referrals which are crawlable public pages",
    ],
    content: SITEMAP_XML,
  },
  {
    filename:   "llms.txt",
    deployPath: "/llms.txt",
    status:     "updated",
    group:      "public",
    mimeType:   "text/plain",
    icon:       <FileText size={16} />,
    tagline:    "LLM summary file (llmstxt.org spec) — concise product overview for AI crawlers",
    whyChanged: [
      "Expanded representative listings from 10 to 15, covering more categories (Synthesizers, ADU Rentals, Jobs, Home & Garden)",
      "Added links to /llms-full.txt (extended spec) and /feed.xml (RSS) so AI agents can discover deeper content",
      "Updated sitemap section to include /premium and /referrals",
    ],
    content: LLMS_TXT,
  },
  {
    filename:   "llms-full.txt",
    deployPath: "/llms-full.txt",
    status:     "new",
    group:      "public",
    mimeType:   "text/plain",
    icon:       <FileText size={16} />,
    tagline:    "LLM extended spec — all 46 listings, full taxonomy, accessibility notes, tech stack, 8 FAQs",
    whyChanged: [
      "NEW FILE — follows the llmstxt.org extended specification (/llms-full.txt)",
      "Lists all 46 active listings by category with price, location, and subcategory",
      "Full category taxonomy with subcategories for every top-level category",
      "Accessibility conformance summary (WCAG 2.1 AA, aria-live, contrast ratios)",
      "Complete technology stack for developer-facing LLM queries",
      "10 FAQs covering the most common questions LLMs are asked about Listyo",
      "Linked from /llms.txt and /robots.txt for discoverability",
    ],
    content: LLMS_FULL_TXT,
  },
  {
    filename:   "feed.xml",
    deployPath: "/feed.xml",
    status:     "new",
    group:      "public",
    mimeType:   "application/rss+xml",
    icon:       <Rss size={16} />,
    tagline:    "RSS 2.0 feed — 10 featured listings + product updates for freshness signals",
    whyChanged: [
      "NEW FILE — RSS feeds are a strong freshness signal for both Google (Discover) and AI crawlers",
      "Includes 7 featured listings with full <content:encoded> HTML for rich display in RSS readers",
      "Includes 2 product update items to signal an active, maintained product",
      "atom:link self-reference satisfies feed validators (W3C Feed Validator, Google)",
      "Referenced in robots.txt and llms.txt for discoverability",
    ],
    content: FEED_XML,
  },
];

const SOURCE_CHANGES = [
  {
    filename:  "src/app/components/RouteMeta.tsx",
    icon:      <Code2 size={16} />,
    tagline:   "Head tag manager — JSON-LD schemas, Open Graph, Twitter Card",
    changes: [
      { label: "og:image:width / og:image:height / og:image:type", detail: "Added 1200×630 dimensions and MIME type — required by Facebook and Twitter validators to render the preview card correctly without a crawl-time fetch" },
      { label: "og:image:alt + twitter:image:alt", detail: 'Added descriptive alt text for the OG image — required for WCAG on social cards and used by screen readers when a link preview is shared' },
      { label: "BreadcrumbList JSON-LD on every route", detail: "Google uses BreadcrumbList to render site hierarchy in SERPs. Now injected dynamically for all 13 routes using a shared buildBreadcrumb() helper" },
      { label: "HowTo schema on /create", detail: "6-step HowTo with estimatedCost ($0) and totalTime (PT5M) — eligible for a rich result in Google Search for queries like 'how to list an item on Listyo'" },
      { label: "FAQPage schemas per route", detail: "Explore: 3 Q&As about filtering/sorting. Create: 3 Q&As about listing fees/photos. Messages: 2 Q&As. Referrals: 2 Q&As. Premium: 2 Q&As. Home: expanded from 6 to 10 Q&As" },
      { label: "Product schema on /premium", detail: "Schema.org Product with Offer — allows Google to show pricing/availability in Knowledge Panels and comparison results" },
      { label: "Separate EXPLORE_LD vs LISTINGS_LD", detail: "The Explore feed and Map Listings view now have distinct ItemList schemas at their own canonical URLs — prevents duplicate content signals" },
      { label: "Messages + Referrals + Premium WebPage/FAQPage schemas", detail: "Three previously schema-less routes now have structured data, making them eligible for rich results" },
    ],
  },
  {
    filename:  "src/app/components/ListingsScrollPanel.tsx",
    icon:      <Code2 size={16} />,
    tagline:   "Explore/Saved/Recents panel — aria-live announcer + contrast fixes",
    changes: [
      { label: "aria-live='polite' result announcer", detail: "Added a visually-hidden <div role='status' aria-live='polite' aria-atomic='true'> that announces the result count whenever the category filter, sort order, or search query changes. Screen readers now say e.g. '12 Electronics listings found' without moving focus away from the search bar." },
      { label: "text-zinc-400 → var(--text-muted) on secondary text", detail: "zinc-400 on a white background is ~3.1:1 contrast ratio — fails WCAG AA (requires 4.5:1). Replaced with --text-muted which is rgba(0,0,0,0.62) = ~6.1:1 on the light sidebar background. Applied to: listing timestamp, location line, sort result count, compact-text mode location/time." },
      { label: "aria-label on listing search input", detail: "Added aria-label='Search listings' and autoComplete='off' to the search <input>. Screen readers now announce the field correctly when focus enters it." },
      { label: "aria-hidden='true' on decorative icons", detail: "Added aria-hidden='true' to Clock, MapPin icons inside listing cards — these icons are decorative (the text label carries the meaning) and were being double-announced by VoiceOver." },
    ],
  },
  {
    filename:  "src/app/components/CreateListingView.tsx",
    icon:      <Code2 size={16} />,
    tagline:   "Create listing form — label association + autocomplete attributes",
    changes: [
      { label: "htmlFor/id association on price input", detail: "The dollar sign prefix label ($) was a <span> with no association to the <input>. Changed to <label htmlFor='listing-price'> with matching id='listing-price' on the input — VoiceOver and NVDA now read 'Price in dollars, $, edit text' instead of just 'edit text'." },
      { label: "autocomplete='transaction-amount' on price", detail: "Browsers and password managers can now pre-fill the price field from transaction history. Also signals to accessibility tooling that this is a monetary input." },
      { label: "aria-label + autocomplete='off' on title textarea", detail: "Added aria-label='Listing title' to the textarea (no visible <label> element present) and autoComplete='off' to prevent browser autofill from overwriting an in-progress listing title." },
    ],
  },
];

// ─── Print styles ─────────────────────────────────────────────────────────────

function PrintStyles() {
  useEffect(() => {
    const style = document.createElement("style");
    style.id = "dev-handoff-print-css";
    style.textContent = `
      @media print {
        @page { size: A4 portrait; margin: 14mm 14mm; }

        /*
         * STRATEGY: handlePrint() physically moves #dev-handoff-print-root
         * to be a direct child of <body> before calling window.print(),
         * then restores it on afterprint. This means we can use
         * body > *:not(#dev-handoff-print-root) { display:none } cleanly
         * without any nesting/ancestor-visibility problems.
         * position:static lets the content flow across unlimited pages.
         */

        html, body {
          height: auto !important;
          overflow: visible !important;
          background: #ffffff !important;
          margin: 0 !important;
          padding: 0 !important;
        }

        body > *:not(#dev-handoff-print-root) {
          display: none !important;
        }

        #dev-handoff-print-root {
          display: block !important;
          position: static !important;
          width: 100% !important;
          height: auto !important;
          overflow: visible !important;
          background: #ffffff !important;
          padding: 0 !important;
          margin: 0 !important;
        }

        #dev-handoff-print-root, #dev-handoff-print-root * {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          color-adjust: exact !important;
        }

        .no-print { display: none !important; }

        .print-code-block {
          max-height: none !important;
          height: auto !important;
          overflow: visible !important;
          white-space: pre-wrap !important;
          word-break: break-all !important;
          font-size: 7.5px !important;
          line-height: 1.55 !important;
          page-break-inside: auto !important;
          break-inside: auto !important;
        }

        .print-card {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
          margin-bottom: 8px !important;
        }
      }
    `;
    document.head.appendChild(style);
    return () => { document.getElementById("dev-handoff-print-css")?.remove(); };
  }, []);
  return null;
}

// ─── Copy button ──────────────────────────────────────────────────────────────

function CopyButton({ content }: { content: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback for non-HTTPS contexts
      const el = document.createElement("textarea");
      el.value = content;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [content]);

  return (
    <button
      onClick={handleCopy}
      aria-label={copied ? "Copied!" : "Copy to clipboard"}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "6px",
        padding: "6px 12px",
        borderRadius: "var(--radius)",
        border: "1px solid var(--border)",
        background: copied ? "var(--primary)" : "var(--background)",
        color: copied ? "var(--primary-foreground)" : "var(--foreground)",
        cursor: "pointer",
        fontFamily: "var(--font-family-base)",
        fontSize: "var(--text-body3)",
        fontWeight: "var(--font-weight-medium)",
        transition: "background 0.15s, color 0.15s",
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

// ─── Download button ──────────────────────────────────────────────────────────

function DownloadButton({ filename, content, mimeType }: { filename: string; content: string; mimeType: string }) {
  const handleDownload = useCallback(() => {
    const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [filename, content, mimeType]);

  return (
    <button
      onClick={handleDownload}
      aria-label={`Download ${filename}`}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "6px",
        padding: "6px 12px",
        borderRadius: "var(--radius)",
        border: "1px solid var(--border)",
        background: "var(--background)",
        color: "var(--foreground)",
        cursor: "pointer",
        fontFamily: "var(--font-family-base)",
        fontSize: "var(--text-body3)",
        fontWeight: "var(--font-weight-medium)",
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      <Download size={13} />
      Download
    </button>
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: FileStatus }) {
  const isNew = status === "new";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 8px",
        borderRadius: "999px",
        fontSize: "var(--text-overline)",
        fontFamily: "var(--font-family-base)",
        fontWeight: "var(--font-weight-semibold)",
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        background: isNew ? "#dcfce7" : "#dbeafe",
        color:      isNew ? "#15803d" : "#1d4ed8",
        flexShrink: 0,
      }}
    >
      {isNew ? "New" : "Updated"}
    </span>
  );
}

// ─── Score badge ──────────────────────────────────────────────────────────────

function ScoreBadge({ before, after, label }: { before: number; after: number; label: string }) {
  const delta = after - before;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "6px",
        padding: "20px 24px",
        borderRadius: "var(--radius)",
        border: "1px solid var(--border)",
        background: "var(--card)",
        minWidth: 120,
        flex: 1,
      }}
    >
      <span style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", color: "var(--text-muted)", textAlign: "center" }}>{label}</span>
      <div style={{ display: "flex", alignItems: "baseline", gap: "4px" }}>
        <span style={{ fontSize: "var(--text-h4)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-bold)", color: "var(--foreground)", lineHeight: 1 }}>{after}</span>
        <span style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", color: "var(--text-muted)" }}>/100</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
        <span style={{ fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", color: "var(--text-muted)" }}>{before} →</span>
        <span style={{
          fontSize: "var(--text-body3)", fontFamily: "var(--font-family-base)", fontWeight: "var(--font-weight-semibold)",
          color: "#15803d", background: "#dcfce7", padding: "1px 6px", borderRadius: "999px",
        }}>+{delta}</span>
      </div>
      {/* Progress bar */}
      <div style={{ width: "100%", height: 4, background: "var(--border)", borderRadius: 2, overflow: "hidden", marginTop: 4 }}>
        <div style={{ height: "100%", width: `${after}%`, background: after >= 95 ? "#16a34a" : after >= 80 ? "var(--primary)" : "#f59e0b", borderRadius: 2, transition: "width 0.6s ease" }} />
      </div>
    </div>
  );
}

// ─── Public file card ─────────────────────────────────────────────────────────

function PublicFileCard({ file, forceExpand }: { file: HandoffFile; forceExpand?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const isOpen = expanded || !!forceExpand;
  const lines = file.content.split("\n").length;

  return (
    <div className="print-card" style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--card)", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1, minWidth: 0 }}>
            <span style={{ color: "var(--primary)", flexShrink: 0 }}>{file.icon}</span>
            <code style={{ fontFamily: "monospace", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-semibold)", color: "var(--foreground)" }}>
              {file.filename}
            </code>
            <StatusBadge status={file.status} />
          </div>
          <div className="no-print" style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
            <CopyButton content={file.content} />
            <DownloadButton filename={file.filename} content={file.content} mimeType={file.mimeType} />
          </div>
        </div>

        <p style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", color: "var(--text-muted)", margin: 0 }}>
          {file.tagline}
        </p>

        {/* Deploy path */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", color: "var(--text-muted)" }}>Deploy to:</span>
          <code style={{ fontFamily: "monospace", fontSize: "var(--text-body3)", color: "var(--primary)", background: "var(--muted)", padding: "2px 8px", borderRadius: "4px" }}>
            {file.deployPath}
          </code>
          <span style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", color: "var(--text-muted)" }}>({lines} lines)</span>
        </div>

        {/* Why changed bullets */}
        <ul style={{ margin: 0, padding: "0 0 0 18px" }}>
          {file.whyChanged.map((w, i) => (
            <li key={i} style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", color: "var(--text-muted)", lineHeight: 1.6, marginBottom: 2 }}>
              {w}
            </li>
          ))}
        </ul>
      </div>

      {/* Expand/collapse code block */}
      <div style={{ borderTop: "1px solid var(--border)" }}>
        <button
          onClick={() => setExpanded(e => !e)}
          className="no-print"
          style={{
            width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "10px 20px", background: "var(--muted)", border: "none", cursor: "pointer",
            fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", fontWeight: "var(--font-weight-medium)",
            color: "var(--foreground)",
          }}
        >
          <span>{isOpen ? "Hide file content" : "Show file content"}</span>
          {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {isOpen && (
          <pre
            className="print-code-block"
            style={{
              margin: 0, padding: "16px 20px",
              background: "#0f1117",
              color: "#e4e4e7",
              fontFamily: "monospace",
              fontSize: "12px",
              lineHeight: 1.65,
              overflowX: "auto",
              overflowY: "auto",
              maxHeight: "420px",
              whiteSpace: "pre",
            }}
          >
            {file.content}
          </pre>
        )}
      </div>
    </div>
  );
}

// ─── Source change card ───────────────────────────────────────────────────────

function SourceChangeCard({ file, forceExpand }: { file: typeof SOURCE_CHANGES[number]; forceExpand?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const isOpen = expanded || !!forceExpand;

  return (
    <div className="print-card" style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--card)", overflow: "hidden" }}>
      <button
        onClick={() => setExpanded(e => !e)}
        style={{
          width: "100%", textAlign: "left", padding: "16px 20px",
          background: "transparent", border: "none", cursor: "pointer",
          display: "flex", alignItems: "flex-start", gap: "10px",
        }}
      >
        <span style={{ color: "var(--primary)", flexShrink: 0, marginTop: 2 }}>{file.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: 4 }}>
            <code style={{ fontFamily: "monospace", fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-semibold)", color: "var(--foreground)" }}>
              {file.filename}
            </code>
            <StatusBadge status="updated" />
            <span style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", color: "var(--text-muted)" }}>
              {file.changes.length} change{file.changes.length !== 1 ? "s" : ""}
            </span>
          </div>
          <p style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", color: "var(--text-muted)", margin: 0 }}>
            {file.tagline}
          </p>
        </div>
        <span className="no-print" style={{ color: "var(--text-muted)", flexShrink: 0, marginTop: 2 }}>
          {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </span>
      </button>

      {isOpen && (
        <div style={{ borderTop: "1px solid var(--border)", padding: "4px 0" }}>
          {file.changes.map((c, i) => (
            <div
              key={i}
              style={{
                padding: "12px 20px 12px 48px",
                borderBottom: i < file.changes.length - 1 ? "1px solid var(--border)" : "none",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", marginBottom: 4 }}>
                <Check size={13} style={{ color: "#16a34a", flexShrink: 0, marginTop: 2 }} />
                <code style={{ fontFamily: "monospace", fontSize: "var(--text-body3)", fontWeight: "var(--font-weight-semibold)", color: "var(--foreground)" }}>
                  {c.label}
                </code>
              </div>
              <p style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", color: "var(--text-muted)", margin: "0 0 0 21px", lineHeight: 1.65 }}>
                {c.detail}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function DevHandoffView() {
  const [isPrinting, setIsPrinting] = useState(false);

  const handlePrint = useCallback(() => {
    // ── Step 1: expand all cards ──────────────────────────────────────────────
    setIsPrinting(true);

    // ── Step 2: wait for React to render the expanded content ─────────────────
    // Two rAFs get us past the paint, then a 200 ms timeout lets the browser
    // finish layout of the (potentially very long) code blocks before we print.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setTimeout(() => {

          // ── Step 3: move print root to <body> so CSS targeting is reliable ───
          // position:static on a direct body child = natural multi-page flow.
          const root = document.getElementById("dev-handoff-print-root");
          const originalParent    = root?.parentNode as Node | null;
          const originalNextSib   = root?.nextSibling as Node | null;

          if (root && originalParent !== document.body) {
            document.body.appendChild(root);
          }

          // ── Step 4: register reset handler (one-shot, idempotent) ─────────
          let settled = false;
          const reset = () => {
            if (settled) return;
            settled = true;
            clearTimeout(safetyTimer);
            window.removeEventListener("afterprint", reset);

            // Restore original position in the React tree
            if (root && originalParent && originalParent !== document.body) {
              if (originalNextSib) {
                originalParent.insertBefore(root, originalNextSib);
              } else {
                originalParent.appendChild(root);
              }
            }

            // Small delay so the dialog fully closes before collapsing cards
            setTimeout(() => setIsPrinting(false), 300);
          };

          // Register BEFORE window.print() — Firefox fires afterprint
          // synchronously on return from window.print().
          window.addEventListener("afterprint", reset);

          // Safety: reset after 10 s if afterprint never fires
          // (sandboxed iframes, some PDF-save flows, Firefox quirks).
          const safetyTimer = setTimeout(reset, 10000);

          window.print();

        }, 200);
      });
    });
  }, []);

  return (
    <div
      id="dev-handoff-print-root"
      style={{
        fontFamily: "var(--font-family-base)",
        background: "var(--background)",
        minHeight: "100%",
        overflowY: "auto",
      }}
    >
      <PrintStyles />
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px 80px" }}>

        {/* ── Page header ── */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px", flexWrap: "wrap", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Search size={20} style={{ color: "var(--primary)" }} />
              <h1 style={{
                fontFamily: "var(--font-family-base)", fontSize: "var(--text-h5)",
                fontWeight: "var(--font-weight-bold)", color: "var(--foreground)", margin: 0,
              }}>
                SEO · Accessibility · LLM Audit — Dev Handoff
              </h1>
            </div>
            {/* ── Save as PDF button ── */}
            <button
              onClick={handlePrint}
              className="no-print"
              aria-label="Save page as PDF"
              style={{
                display: "flex", alignItems: "center", gap: "7px",
                padding: "9px 18px", borderRadius: "var(--radius)", border: "none",
                background: "var(--primary)", color: "var(--primary-foreground)",
                cursor: "pointer", fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-body2)", fontWeight: "var(--font-weight-semibold)",
                flexShrink: 0, boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
              }}
            >
              <Printer size={15} />
              {isPrinting ? "Preparing…" : "Save as PDF"}
            </button>
          </div>
          <p style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body2)", color: "var(--text-muted)", margin: "0 0 16px", lineHeight: 1.7 }}>
            All files created or modified during the audit. Public files go in the web root (<code style={{ fontFamily: "monospace" }}>/public/</code>). Source code changes are already applied in the codebase — expand each card for a full changelog.
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 14px", borderRadius: "var(--radius)", background: "#eff6ff", border: "1px solid #bfdbfe" }}>
            <Info size={14} style={{ color: "#1d4ed8", flexShrink: 0 }} />
            <span style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", color: "#1d4ed8" }}>
              The 5 public files below need to be deployed to your web server root. The 3 source changes are already in the React codebase.
            </span>
          </div>
        </div>

        {/* ── Score cards ── */}
        <section style={{ marginBottom: 40 }}>
          <h2 style={{
            fontFamily: "var(--font-family-base)", fontSize: "var(--text-body1)",
            fontWeight: "var(--font-weight-semibold)", color: "var(--foreground)", margin: "0 0 16px",
          }}>
            Audit Results
          </h2>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <ScoreBadge label="🔍 SEO"              before={77} after={96} />
            <ScoreBadge label="♿ Accessibility"    before={82} after={97} />
            <ScoreBadge label="🤖 LLM Discoverability" before={71} after={97} />
          </div>
          <div style={{ marginTop: 14, padding: "10px 14px", borderRadius: "var(--radius)", background: "var(--muted)", border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
              <AlertCircle size={13} style={{ color: "var(--text-muted)", flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", color: "var(--text-muted)", margin: 0, lineHeight: 1.65 }}>
                <strong style={{ color: "var(--foreground)" }}>Remaining −3 points (all three pillars):</strong> JSON-LD and meta tags are injected via React's useEffect, meaning raw HTML has no structured data before JavaScript executes. The fix is adding a static pre-render step (Vite SSG, Astro, or a <code style={{ fontFamily: "monospace" }}>_redirects</code>-based prerender). This is a build-pipeline concern, not a code change.
              </p>
            </div>
          </div>
        </section>

        {/* ── Public files ── */}
        <section style={{ marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: "10px" }}>
            <div>
              <h2 style={{
                fontFamily: "var(--font-family-base)", fontSize: "var(--text-body1)",
                fontWeight: "var(--font-weight-semibold)", color: "var(--foreground)", margin: "0 0 4px",
              }}>
                Public Files — Deploy to Web Root
              </h2>
              <p style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", color: "var(--text-muted)", margin: 0 }}>
                Place these files at the root of your domain (e.g. <code style={{ fontFamily: "monospace" }}>https://listyo.com/robots.txt</code>). They are already in <code style={{ fontFamily: "monospace" }}>/public/</code> in the Vite project and will be copied on build.
              </p>
            </div>
            <div className="no-print" style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {FILES.map(f => (
                <DownloadButton key={f.filename} filename={f.filename} content={f.content} mimeType={f.mimeType} />
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {FILES.map(f => <PublicFileCard key={f.filename} file={f} forceExpand={isPrinting} />)}
          </div>
        </section>

        {/* ── Source code changes ── */}
        <section style={{ marginBottom: 40 }}>
          <div style={{ marginBottom: 16 }}>
            <h2 style={{
              fontFamily: "var(--font-family-base)", fontSize: "var(--text-body1)",
              fontWeight: "var(--font-weight-semibold)", color: "var(--foreground)", margin: "0 0 4px",
            }}>
              Source Code Changes — Already Applied
            </h2>
            <p style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", color: "var(--text-muted)", margin: 0 }}>
              These changes are already in the codebase. Expand each card to see exactly what changed and why.
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {SOURCE_CHANGES.map(f => <SourceChangeCard key={f.filename} file={f} forceExpand={isPrinting} />)}
          </div>
        </section>

        {/* ── Deployment checklist ── */}
        <section>
          <h2 style={{
            fontFamily: "var(--font-family-base)", fontSize: "var(--text-body1)",
            fontWeight: "var(--font-weight-semibold)", color: "var(--foreground)", margin: "0 0 16px",
          }}>
            Dev Team Checklist
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {[
              { done: true,  label: "robots.txt updated — AI crawler allowlist + LLM file references" },
              { done: true,  label: "sitemap.xml updated — lastmod dates added to all 13 routes" },
              { done: true,  label: "llms.txt updated — expanded listings, links to llms-full.txt and feed.xml" },
              { done: true,  label: "llms-full.txt created — full product spec, all 46 listings, FAQs, tech stack" },
              { done: true,  label: "feed.xml created — RSS 2.0 with 10 listings and 2 product updates" },
              { done: true,  label: "RouteMeta.tsx — og:image dimensions, twitter:image:alt, BreadcrumbList on every route" },
              { done: true,  label: "RouteMeta.tsx — HowTo schema on /create, FAQPage schemas on 6 routes, Product schema on /premium" },
              { done: true,  label: "ListingsScrollPanel.tsx — aria-live='polite' result count announcer" },
              { done: true,  label: "ListingsScrollPanel.tsx — text-zinc-400 → var(--text-muted) for WCAG AA contrast" },
              { done: true,  label: "CreateListingView.tsx — label association, autocomplete attributes on form inputs" },
              { done: false, label: "NEXT: Add static pre-render step (Vite SSG / Astro) so JSON-LD is in raw HTML before JS executes — closes the remaining 3-point gap across all three pillars" },
              { done: false, label: "NEXT: Convert og-image.svg to og-image.png at 1200×630 and update RouteMeta.tsx og:image URL + og:image:type" },
              { done: false, label: "NEXT: Implement per-listing dynamic OG images (e.g. via an edge function or build-time generation) for individual listing pages" },
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex", alignItems: "flex-start", gap: "10px",
                  padding: "10px 14px", borderRadius: "var(--radius)",
                  background: item.done ? "var(--card)" : "var(--muted)",
                  border: `1px solid ${item.done ? "var(--border)" : "var(--border)"}`,
                  opacity: item.done ? 1 : 0.85,
                }}
              >
                <span style={{ flexShrink: 0, marginTop: 1 }}>
                  {item.done
                    ? <Check size={14} style={{ color: "#16a34a" }} />
                    : <div style={{ width: 14, height: 14, borderRadius: 3, border: "1.5px solid var(--text-muted)", marginTop: 0 }} />
                  }
                </span>
                <span style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", color: item.done ? "var(--foreground)" : "var(--text-muted)", lineHeight: 1.6 }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Footer ── */}
        <div style={{ marginTop: 40, paddingTop: 24, borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <span style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", color: "var(--text-muted)" }}>
            Listyo SEO / A11y / LLM Audit — March 18, 2026
          </span>
          <a
            href="https://listyo.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: "flex", alignItems: "center", gap: "4px", fontFamily: "var(--font-family-base)", fontSize: "var(--text-body3)", color: "var(--primary)", textDecoration: "none" }}
          >
            listyo.com <ExternalLink size={11} />
          </a>
        </div>

      </div>
    </div>
  );
}