import { useState, useEffect, useRef } from "react";
import {
  Search,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  Menu,
  X,
  ExternalLink,
  ArrowLeft,
  ArrowRight,
  Info,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  Code2,
  Zap,
  Shield,
  Globe,
  Package,
  HelpCircle,
  FileText,
  Home,
} from "lucide-react";

// ─── Nav Structure ────────────────────────────────────────────────────────────

interface DocItem {
  id: string;
  label: string;
  badge?: string;
}

interface DocSection {
  id: string;
  label: string;
  icon: React.ElementType;
  items: DocItem[];
}

const DOC_SECTIONS: DocSection[] = [
  {
    id: "overview",
    label: "Overview",
    icon: Home,
    items: [{ id: "overview", label: "Overview" }],
  },
  {
    id: "getting-started",
    label: "Getting Started",
    icon: Zap,
    items: [
      { id: "introduction", label: "Introduction" },
      { id: "quick-start", label: "Quick Start Guide" },
      { id: "authentication", label: "Authentication" },
      { id: "rate-limits", label: "Rate Limits & Quotas" },
      { id: "error-codes", label: "Error Codes" },
    ],
  },
  {
    id: "core-concepts",
    label: "Core Concepts",
    icon: BookOpen,
    items: [
      { id: "listings-concept", label: "Listings" },
      { id: "users-profiles", label: "Users & Profiles" },
      { id: "messaging-concept", label: "Messaging System" },
      { id: "geolocation", label: "Location & Maps" },
    ],
  },
  {
    id: "api-reference",
    label: "API Reference",
    icon: Code2,
    items: [
      { id: "listings-api", label: "Listings API" },
      { id: "users-api", label: "Users API" },
      { id: "messages-api", label: "Messages API" },
      { id: "search-api", label: "Search API" },
      { id: "webhooks-api", label: "Webhooks", badge: "New" },
    ],
  },
  {
    id: "guides",
    label: "Integration Guides",
    icon: FileText,
    items: [
      { id: "first-app", label: "Building Your First App" },
      { id: "best-practices", label: "Best Practices" },
      { id: "error-handling", label: "Error Handling" },
      { id: "performance", label: "Performance Optimization" },
    ],
  },
  {
    id: "sdks",
    label: "SDKs & Tools",
    icon: Package,
    items: [
      { id: "js-sdk", label: "JavaScript SDK" },
      { id: "python-sdk", label: "Python SDK" },
      { id: "cli", label: "CLI Tools" },
      { id: "postman", label: "Postman Collection" },
    ],
  },
  {
    id: "security",
    label: "Security",
    icon: Shield,
    items: [
      { id: "security-overview", label: "Security Overview" },
      { id: "oauth", label: "OAuth 2.0" },
      { id: "scopes", label: "Permission Scopes" },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    icon: HelpCircle,
    items: [
      { id: "changelog", label: "Changelog", badge: "Updated" },
      { id: "faq", label: "FAQ" },
      { id: "community", label: "Community Forum" },
      { id: "support", label: "Support" },
    ],
  },
];

// Flat ordered list for prev/next
const ALL_PAGES: { id: string; label: string; section: string }[] = DOC_SECTIONS.flatMap(s =>
  s.items.map(item => ({ id: item.id, label: item.label, section: s.label }))
);

// ─── TOC per page ─────────────────────────────────────────────────────────────

const PAGE_TOC: Record<string, { id: string; label: string; level?: number }[]> = {
  overview: [
    { id: "intro", label: "Introduction" },
    { id: "what-is", label: "What is Listyo API?" },
    { id: "key-capabilities", label: "Key Capabilities" },
    { id: "quick-start-toc", label: "Quick Start" },
    { id: "api-basics", label: "API Basics" },
    { id: "auth-toc", label: "Authentication" },
    { id: "rate-limits-toc", label: "Rate Limits" },
    { id: "next-steps", label: "Next Steps" },
  ],
  "quick-start": [
    { id: "prerequisites", label: "Prerequisites" },
    { id: "install", label: "Installation" },
    { id: "first-request", label: "Your First Request" },
    { id: "response", label: "Understanding the Response" },
  ],
  authentication: [
    { id: "overview-auth", label: "Overview" },
    { id: "api-keys", label: "API Keys" },
    { id: "oauth-flow", label: "OAuth 2.0 Flow" },
    { id: "tokens", label: "Access Tokens" },
    { id: "refresh", label: "Refreshing Tokens" },
  ],
};

// ─── Code Block ───────────────────────────────────────────────────────────────

function CodeBlock({ code, lang = "bash" }: { code: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative my-5 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700">
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-800 dark:bg-zinc-900 border-b border-zinc-700">
        <span className="text-zinc-400 tracking-wide" style={{ fontSize: "12px" }}>
          {lang}
        </span>
        <button
          onClick={copy}
          className="flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors"
          style={{ fontSize: "12px" }}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre
        className="bg-zinc-900 text-zinc-100 px-5 py-4 overflow-x-auto"
        style={{ fontSize: "13.5px", lineHeight: "1.7", margin: 0 }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

// ─── Callout Box ─────────────────────────────────────────────────────────────

type CalloutType = "info" | "warning" | "tip" | "note";

function Callout({ type = "info", children }: { type?: CalloutType; children: React.ReactNode }) {
  const config = {
    info:    { icon: Info,          bg: "bg-blue-50 dark:bg-blue-950/30",    border: "border-blue-200 dark:border-blue-800",    text: "text-blue-800 dark:text-blue-300",    label: "Info"    },
    warning: { icon: AlertTriangle, bg: "bg-amber-50 dark:bg-amber-950/30",  border: "border-amber-200 dark:border-amber-800",  text: "text-amber-800 dark:text-amber-300",  label: "Warning" },
    tip:     { icon: Lightbulb,     bg: "bg-green-50 dark:bg-green-950/30",  border: "border-green-200 dark:border-green-800",  text: "text-green-800 dark:text-green-300",  label: "Tip"     },
    note:    { icon: FileText,      bg: "bg-zinc-50 dark:bg-zinc-800/50",    border: "border-zinc-200 dark:border-zinc-700",    text: "text-zinc-700 dark:text-zinc-300",    label: "Note"    },
  }[type];
  const Icon = config.icon;
  return (
    <div className={`flex gap-3 my-5 p-4 rounded-xl border ${config.bg} ${config.border}`}>
      <Icon size={17} className={`flex-shrink-0 mt-0.5 ${config.text}`} />
      <div className={`${config.text}`} style={{ fontSize: "15px", lineHeight: "1.6" }}>
        <span className="font-semibold">{config.label}: </span>
        {children}
      </div>
    </div>
  );
}

// ─── Doc Table ───────────────────────────────────────────────────────────────

function DocTable({ headers, rows }: { headers: string[]; rows: (string | React.ReactNode)[][] }) {
  return (
    <div className="my-5 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-700">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-zinc-50 dark:bg-zinc-800/60">
            {headers.map((h) => (
              <th
                key={h}
                className="text-left px-4 py-3 text-zinc-700 dark:text-zinc-300 border-b border-zinc-200 dark:border-zinc-700"
                style={{ fontSize: "13px" }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              className="border-b border-zinc-100 dark:border-zinc-800 last:border-0 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors"
            >
              {row.map((cell, j) => (
                <td
                  key={j}
                  className="px-4 py-3 text-zinc-600 dark:text-zinc-400 align-top"
                  style={{ fontSize: "14px" }}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Page Contents ───────────────────────────────────────────────────────────

function OverviewPage() {
  return (
    <div style={{ display: "contents" }}>
      <div id="intro">
        <p className="text-zinc-500 dark:text-zinc-400 mt-1 mb-6" style={{ fontSize: "14px" }}>
          Last updated: <strong className="text-zinc-700 dark:text-zinc-300">February 25, 2026</strong>
        </p>
        <p style={{ fontSize: "16px", lineHeight: "1.75", color: "inherit" }} className="text-zinc-700 dark:text-zinc-300 mb-4">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
        </p>
        <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-4">
          Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.
        </p>
      </div>

      <hr className="my-8 border-zinc-200 dark:border-zinc-700" />

      <div id="what-is">
        <h2 className="text-zinc-900 dark:text-zinc-100 mb-3" style={{ fontSize: "22px", fontWeight: 600 }}>
          What is Listyo API?
        </h2>
        <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-4">
          Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit.
        </p>
        <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-4">
          Ut labore et dolore magnam aliquam quaerat voluptatem. Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam, nisi ut aliquid ex ea commodi consequatur?
        </p>
        <Callout type="tip">
          Before getting started, make sure you have registered a developer account at <span className="font-mono bg-zinc-100 dark:bg-zinc-800 px-1 rounded" style={{ fontSize: "13px" }}>developers.listyo.com</span> and obtained your API credentials.
        </Callout>
      </div>

      <div id="key-capabilities">
        <h2 className="text-zinc-900 dark:text-zinc-100 mb-3 mt-8" style={{ fontSize: "22px", fontWeight: 600 }}>
          Key Capabilities
        </h2>
        <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-5">
          Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur, vel illum qui dolorem eum fugiat quo voluptas nulla pariatur.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {[
            { icon: Globe,    title: "Listings Management",  desc: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore." },
            { icon: Shield,   title: "Secure Authentication", desc: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea." },
            { icon: Zap,      title: "Real-time Webhooks",   desc: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla." },
            { icon: Package,  title: "Rich SDKs",            desc: "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit." },
          ].map((item) => (
            <div
              key={item.title}
              className="flex gap-3 p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-600 transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0">
                <item.icon size={18} className="text-zinc-600 dark:text-zinc-400" />
              </div>
              <div>
                <p className="text-zinc-900 dark:text-zinc-100 font-medium mb-1" style={{ fontSize: "15px" }}>
                  {item.title}
                </p>
                <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "14px", lineHeight: "1.6" }}>
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <hr className="my-8 border-zinc-200 dark:border-zinc-700" />

      <div id="quick-start-toc">
        <h2 className="text-zinc-900 dark:text-zinc-100 mb-3" style={{ fontSize: "22px", fontWeight: 600 }}>
          Quick Start
        </h2>
        <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-4">
          At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident.
        </p>
        <h3 className="text-zinc-900 dark:text-zinc-100 mb-2 mt-6" style={{ fontSize: "17px", fontWeight: 600 }}>
          Install the SDK
        </h3>
        <CodeBlock lang="bash" code={`npm install @listyo/sdk
# or with yarn
yarn add @listyo/sdk
# or with pnpm
pnpm add @listyo/sdk`} />
        <h3 className="text-zinc-900 dark:text-zinc-100 mb-2 mt-6" style={{ fontSize: "17px", fontWeight: 600 }}>
          Initialize the client
        </h3>
        <CodeBlock lang="javascript" code={`import { ListyoClient } from '@listyo/sdk';

const client = new ListyoClient({
  apiKey: process.env.LISTYO_API_KEY,
  region: 'us-west-2',
});

// Fetch listings near Austin, TX
const listings = await client.listings.search({
  lat: 30.2672,
  lng: -97.7431,
  radius: 10, // km
  limit: 20,
});

console.log(listings.data);`} />
        <Callout type="info">
          Make sure to store your API key in an environment variable and never expose it in client-side code. See our <a href="#" className="underline">Security Best Practices</a> guide for more details.
        </Callout>
      </div>

      <hr className="my-8 border-zinc-200 dark:border-zinc-700" />

      <div id="api-basics">
        <h2 className="text-zinc-900 dark:text-zinc-100 mb-3" style={{ fontSize: "22px", fontWeight: 600 }}>
          API Basics
        </h2>
        <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-5">
          Similique sunt in culpa qui officia deserunt mollitia animi, id est laborum et dolorum fuga. Et harum quidem rerum facilis est et expedita distinctio.
        </p>
        <h3 className="text-zinc-900 dark:text-zinc-100 mb-3 mt-5" style={{ fontSize: "17px", fontWeight: 600 }}>
          Base URL
        </h3>
        <CodeBlock lang="text" code={`https://api.listyo.com/v1`} />
        <h3 className="text-zinc-900 dark:text-zinc-100 mb-3 mt-5" style={{ fontSize: "17px", fontWeight: 600 }}>
          Core Endpoints
        </h3>
        <DocTable
          headers={["Endpoint", "Method", "Description"]}
          rows={[
            [<code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-700 dark:text-zinc-300" style={{ fontSize: "13px" }}>/listings</code>, "GET", "Lorem ipsum dolor sit amet, consectetur adipiscing elit."],
            [<code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-700 dark:text-zinc-300" style={{ fontSize: "13px" }}>/listings/:id</code>, "GET", "Sed do eiusmod tempor incididunt ut labore et dolore."],
            [<code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-700 dark:text-zinc-300" style={{ fontSize: "13px" }}>/listings</code>, "POST", "Ut enim ad minim veniam, quis nostrud exercitation."],
            [<code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-700 dark:text-zinc-300" style={{ fontSize: "13px" }}>/listings/:id</code>, "PATCH", "Duis aute irure dolor in reprehenderit in voluptate."],
            [<code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-700 dark:text-zinc-300" style={{ fontSize: "13px" }}>/listings/:id</code>, "DELETE", "Excepteur sint occaecat cupidatat non proident."],
            [<code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-700 dark:text-zinc-300" style={{ fontSize: "13px" }}>/users/:id</code>, "GET", "Nemo enim ipsam voluptatem quia voluptas sit."],
            [<code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-700 dark:text-zinc-300" style={{ fontSize: "13px" }}>/messages</code>, "GET", "Quis autem vel eum iure reprehenderit qui in ea."],
          ]}
        />
      </div>

      <hr className="my-8 border-zinc-200 dark:border-zinc-700" />

      <div id="auth-toc">
        <h2 className="text-zinc-900 dark:text-zinc-100 mb-3" style={{ fontSize: "22px", fontWeight: 600 }}>
          Authentication
        </h2>
        <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-4">
          Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus id quod maxime placeat facere possimus, omnis voluptas assumenda est, omnis dolor repellendus.
        </p>
        <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-4">
          Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet ut et voluptates repudiandae sint et molestiae non recusandae.
        </p>
        <CodeBlock lang="javascript" code={`// Authenticate every request with your API key
const response = await fetch('https://api.listyo.com/v1/listings', {
  headers: {
    'Authorization': \`Bearer \${process.env.LISTYO_API_KEY}\`,
    'Content-Type': 'application/json',
  },
});`} />
        <Callout type="warning">
          API keys should be kept secret. If you suspect your key has been compromised, rotate it immediately from the Developer Dashboard. Leaked keys can result in unexpected charges and unauthorized access.
        </Callout>
      </div>

      <hr className="my-8 border-zinc-200 dark:border-zinc-700" />

      <div id="rate-limits-toc">
        <h2 className="text-zinc-900 dark:text-zinc-100 mb-3" style={{ fontSize: "22px", fontWeight: 600 }}>
          Rate Limits
        </h2>
        <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-5">
          Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores alias consequatur aut perferendis doloribus asperiores repellat.
        </p>
        <DocTable
          headers={["Plan", "Requests / minute", "Requests / day", "Burst limit"]}
          rows={[
            ["Free",       "60",     "10,000",  "120"],
            ["Developer",  "300",    "100,000", "600"],
            ["Pro",        "1,000",  "500,000", "2,000"],
            ["Enterprise", "Custom", "Custom",  "Custom"],
          ]}
        />
        <p style={{ fontSize: "15px", lineHeight: "1.7" }} className="text-zinc-500 dark:text-zinc-400 mt-3">
          Rate limit headers are returned with every response. Check <code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 rounded" style={{ fontSize: "13px" }}>X-RateLimit-Remaining</code> and <code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 rounded" style={{ fontSize: "13px" }}>X-RateLimit-Reset</code> to manage your usage.
        </p>
      </div>

      <hr className="my-8 border-zinc-200 dark:border-zinc-700" />

      <div id="next-steps">
        <h2 className="text-zinc-900 dark:text-zinc-100 mb-4" style={{ fontSize: "22px", fontWeight: 600 }}>
          Next Steps
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: "Quick Start Guide",    desc: "Follow our step-by-step guide to make your first API call in under 5 minutes.",                icon: Zap      },
            { label: "Authentication",       desc: "Learn how to securely authenticate your application using OAuth 2.0 and API keys.",           icon: Shield   },
            { label: "API Reference",        desc: "Explore the full REST API reference with all endpoints, parameters, and response schemas.",    icon: Code2    },
            { label: "SDKs & Tools",         desc: "Download our official SDKs for JavaScript, Python, and more to speed up development.",        icon: Package  },
          ].map((card) => (
            <button
              key={card.label}
              className="flex gap-3 p-4 text-left rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-600 hover:shadow-sm transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0 group-hover:bg-zinc-200 dark:group-hover:bg-zinc-700 transition-colors">
                <card.icon size={18} className="text-zinc-600 dark:text-zinc-400" />
              </div>
              <div>
                <p className="text-zinc-900 dark:text-zinc-100 font-medium mb-0.5" style={{ fontSize: "15px" }}>
                  {card.label} <ArrowRight size={13} className="inline opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                </p>
                <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "14px", lineHeight: "1.55" }}>
                  {card.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function QuickStartPage() {
  return (
    <div style={{ display: "contents" }}>
      <p className="text-zinc-500 dark:text-zinc-400 mt-1 mb-6" style={{ fontSize: "14px" }}>
        Last updated: <strong className="text-zinc-700 dark:text-zinc-300">February 25, 2026</strong>
      </p>
      <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-6">
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. This guide will walk you through making your first Listyo API call in under five minutes.
      </p>
      <div id="prerequisites">
        <h2 className="text-zinc-900 dark:text-zinc-100 mb-3" style={{ fontSize: "22px", fontWeight: 600 }}>Prerequisites</h2>
        <ul className="space-y-2 mb-5 text-zinc-700 dark:text-zinc-300" style={{ fontSize: "15px", lineHeight: "1.7" }}>
          {["A Listyo developer account", "Node.js v18 or higher", "npm, yarn, or pnpm", "A valid API key from the Developer Dashboard"].map(item => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-zinc-400 flex-shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div id="install">
        <h2 className="text-zinc-900 dark:text-zinc-100 mb-3 mt-8" style={{ fontSize: "22px", fontWeight: 600 }}>Installation</h2>
        <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-4">
          Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium. Install the official SDK using your preferred package manager.
        </p>
        <CodeBlock lang="bash" code={`npm install @listyo/sdk dotenv`} />
      </div>
      <div id="first-request">
        <h2 className="text-zinc-900 dark:text-zinc-100 mb-3 mt-8" style={{ fontSize: "22px", fontWeight: 600 }}>Your First Request</h2>
        <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-4">
          Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit. Create a file called <code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 rounded" style={{ fontSize: "13px" }}>index.js</code> and add the following:
        </p>
        <CodeBlock lang="javascript" code={`import 'dotenv/config';
import { ListyoClient } from '@listyo/sdk';

const client = new ListyoClient({
  apiKey: process.env.LISTYO_API_KEY,
});

async function main() {
  const result = await client.listings.search({
    query: 'vintage furniture',
    location: { lat: 30.2672, lng: -97.7431 },
    radius: 25,
    sort: 'relevance',
    limit: 10,
  });

  for (const listing of result.data) {
    console.log(\`[\${listing.id}] \${listing.title} — \$\${listing.price}\`);
  }
}

main().catch(console.error);`} />
        <Callout type="note">
          Replace <code className="bg-zinc-100 dark:bg-zinc-800 px-1 rounded" style={{ fontSize: "13px" }}>LISTYO_API_KEY</code> with your actual API key. Never hard-code credentials directly in source files.
        </Callout>
      </div>
      <div id="response">
        <h2 className="text-zinc-900 dark:text-zinc-100 mb-3 mt-8" style={{ fontSize: "22px", fontWeight: 600 }}>Understanding the Response</h2>
        <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-4">
          At vero eos et accusamus et iusto odio dignissimos ducimus. All API responses follow a consistent envelope format:
        </p>
        <CodeBlock lang="json" code={`{
  "data": [ ... ],
  "meta": {
    "total": 142,
    "page": 1,
    "per_page": 10,
    "next_cursor": "eyJpZCI6Ijg3NiJ9"
  },
  "errors": null
}`} />
      </div>
    </div>
  );
}

function GenericPage({ title }: { title: string }) {
  return (
    <div style={{ display: "contents" }}>
      <p className="text-zinc-500 dark:text-zinc-400 mt-1 mb-6" style={{ fontSize: "14px" }}>
        Last updated: <strong className="text-zinc-700 dark:text-zinc-300">February 25, 2026</strong>
      </p>
      <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-6">
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
      </p>
      <h2 className="text-zinc-900 dark:text-zinc-100 mb-3 mt-6" style={{ fontSize: "22px", fontWeight: 600 }}>Overview</h2>
      <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-4">
        Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
      </p>
      <Callout type="info">
        This section is under active development. Consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
      </Callout>
      <h2 className="text-zinc-900 dark:text-zinc-100 mb-3 mt-8" style={{ fontSize: "22px", fontWeight: 600 }}>Details</h2>
      <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-4">
        Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.
      </p>
      <CodeBlock lang="javascript" code={`// Example usage for ${title}
import { ListyoClient } from '@listyo/sdk';

const client = new ListyoClient({ apiKey: process.env.LISTYO_API_KEY });

// Lorem ipsum implementation
const result = await client.${title.toLowerCase().replace(/[^a-z]/g, '')}.list({
  limit: 20,
  cursor: null,
});`} />
      <h2 className="text-zinc-900 dark:text-zinc-100 mb-3 mt-8" style={{ fontSize: "22px", fontWeight: 600 }}>Parameters</h2>
      <DocTable
        headers={["Parameter", "Type", "Required", "Description"]}
        rows={[
          ["limit",  "integer", "No",  "Lorem ipsum dolor sit amet, consectetur adipiscing. Default: 20, max: 100."],
          ["cursor", "string",  "No",  "Sed do eiusmod tempor incididunt pagination cursor from previous response."],
          ["filter", "object",  "No",  "Ut enim ad minim veniam filtering options object."],
          ["sort",   "string",  "No",  "Quis nostrud exercitation sort order. One of: relevance, date, price."],
        ]}
      />
      <h2 className="text-zinc-900 dark:text-zinc-100 mb-3 mt-8" style={{ fontSize: "22px", fontWeight: 600 }}>Response</h2>
      <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-4">
        Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus id quod maxime placeat facere possimus.
      </p>
      <CodeBlock lang="json" code={`{
  "data": {
    "id": "lst_a1b2c3d4",
    "title": "Lorem ipsum listing title",
    "description": "Sed ut perspiciatis unde omnis iste natus...",
    "price": 149.99,
    "currency": "USD",
    "status": "active",
    "created_at": "2026-02-25T12:00:00Z",
    "updated_at": "2026-02-25T14:30:00Z"
  },
  "meta": { "request_id": "req_xyz789" },
  "errors": null
}`} />
    </div>
  );
}

function FAQPage() {
  const [openItems, setOpenItems] = useState<Record<number, boolean>>({});
  
  const toggleItem = (index: number) => {
    setOpenItems(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const faqs = [
    {
      question: "How do I get started with the Listyo API?",
      answer: "To get started, first create a developer account at developers.listyo.com. Once registered, generate your API key from the dashboard. Then install our SDK using npm install @listyo/sdk and follow our Quick Start Guide to make your first API call."
    },
    {
      question: "What are the rate limits for API calls?",
      answer: "Rate limits vary by plan: Free tier allows 60 requests/minute, Developer tier allows 300 requests/minute, Pro tier allows 1,000 requests/minute, and Enterprise offers custom limits. All plans include burst allowances for occasional spikes in traffic."
    },
    {
      question: "How do I authenticate API requests?",
      answer: "We support two authentication methods: API keys for server-side applications and OAuth 2.0 for user-facing applications. Include your API key in the Authorization header as 'Bearer YOUR_API_KEY' for all requests. Never expose API keys in client-side code."
    },
    {
      question: "Can I use the API for commercial projects?",
      answer: "Yes! All paid plans (Developer, Pro, and Enterprise) include commercial use rights. The Free tier is limited to personal projects and development/testing purposes. Review our Terms of Service for complete details."
    },
    {
      question: "What SDKs are available?",
      answer: "We provide official SDKs for JavaScript/Node.js, Python, and Ruby. Community-maintained SDKs are also available for PHP, Go, and Java. All SDKs are open source and available on our GitHub organization."
    },
    {
      question: "How do I handle pagination in API responses?",
      answer: "Our API uses cursor-based pagination. Each response includes a 'next_cursor' field in the meta object. Pass this cursor to the next request to retrieve the next page of results. This approach is more reliable than offset-based pagination for large datasets."
    },
    {
      question: "What regions are supported for geolocation searches?",
      answer: "Currently, we support geolocation searches in North America, Europe, and Australia. We're actively expanding to additional regions. All coordinates should be provided in decimal degrees (WGS84 format)."
    },
    {
      question: "How do webhooks work?",
      answer: "Webhooks allow you to receive real-time notifications when events occur. Configure webhook endpoints in your developer dashboard, and we'll send HTTP POST requests to your URL when listings are created, updated, or deleted. All webhook payloads are signed for security verification."
    },
    {
      question: "What image formats and sizes are supported?",
      answer: "We accept JPEG, PNG, and WebP formats. Maximum file size is 10MB per image. Images are automatically resized and optimized for different display contexts. We recommend uploading high-quality source images (minimum 1200px width) for best results."
    },
    {
      question: "How do I report bugs or request features?",
      answer: "Use the 'Report a Bug' option in the Help menu to submit bug reports. For feature requests, visit our Community Forum where you can discuss ideas with other developers and vote on proposed features. Enterprise customers can contact their dedicated support team directly."
    },
    {
      question: "Is there a sandbox environment for testing?",
      answer: "Yes! All accounts include access to our sandbox environment at sandbox-api.listyo.com. The sandbox mirrors production functionality but uses test data. API keys are separate between sandbox and production environments."
    },
    {
      question: "What's included in the Enterprise plan?",
      answer: "Enterprise plans include custom rate limits, dedicated support, SLA guarantees, priority feature requests, and optional on-premise deployment. Contact our sales team for a customized quote and to discuss your specific requirements."
    }
  ];

  return (
    <div style={{ display: "contents" }}>
      <p className="text-zinc-500 dark:text-zinc-400 mt-1 mb-6" style={{ fontSize: "14px" }}>
        Last updated: <strong className="text-zinc-700 dark:text-zinc-300">February 28, 2026</strong>
      </p>
      <p style={{ fontSize: "16px", lineHeight: "1.75" }} className="text-zinc-700 dark:text-zinc-300 mb-8">
        Find answers to commonly asked questions about the Listyo API, authentication, rate limits, and best practices.
      </p>

      <div className="space-y-3">
        {faqs.map((faq, index) => {
          const isOpen = openItems[index] ?? false;
          return (
            <div
              key={index}
              className="border border-zinc-200 dark:border-zinc-700 rounded-xl overflow-hidden bg-white dark:bg-zinc-900"
            >
              <button
                onClick={() => toggleItem(index)}
                className="w-full flex items-start gap-3 px-5 py-4 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <h3 className="text-zinc-900 dark:text-zinc-100 font-medium pr-2" style={{ fontSize: "16px", lineHeight: "1.5" }}>
                    {faq.question}
                  </h3>
                </div>
                <ChevronDown
                  size={18}
                  className={`flex-shrink-0 text-zinc-400 transition-transform duration-200 mt-0.5 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 pt-1 border-t border-zinc-100 dark:border-zinc-800">
                  <p
                    className="text-zinc-600 dark:text-zinc-400"
                    style={{ fontSize: "15px", lineHeight: "1.7" }}
                  >
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-10 p-5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700">
        <h3 className="text-zinc-900 dark:text-zinc-100 font-medium mb-2" style={{ fontSize: "16px" }}>
          Can't find what you're looking for?
        </h3>
        <p className="text-zinc-600 dark:text-zinc-400 mb-4" style={{ fontSize: "15px", lineHeight: "1.6" }}>
          Check out our Community Forum or contact our support team for additional help.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="px-4 py-2 rounded-lg bg-zinc-800 dark:bg-zinc-700 text-white hover:bg-zinc-700 dark:hover:bg-zinc-600 transition-colors" style={{ fontSize: "14px" }}>
            Visit Community Forum
          </button>
          <button className="px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors" style={{ fontSize: "14px" }}>
            Contact Support
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Doc Left Sidebar ─────────────────────────────────────────────────────────

function DocSidebar({
  activePageId,
  onNavigate,
  mobileOpen,
  onMobileClose,
}: {
  activePageId: string;
  onNavigate: (id: string) => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(() => {
    const state: Record<string, boolean> = {};
    DOC_SECTIONS.forEach(s => {
      state[s.id] = s.items.some(i => i.id === "overview") || s.items.some(i => i.id === "introduction") || s.items.some(i => i.id === "quick-start");
    });
    // default expand the section containing the active page
    DOC_SECTIONS.forEach(s => {
      if (s.items.some(i => i.id === "overview" || i.id === "introduction" || i.id === "quick-start" || i.id === "authentication")) {
        state[s.id] = true;
      }
    });
    return state;
  });

  // Auto-expand section containing active page
  useEffect(() => {
    DOC_SECTIONS.forEach(s => {
      if (s.items.some(i => i.id === activePageId)) {
        setExpandedSections(prev => ({ ...prev, [s.id]: true }));
      }
    });
  }, [activePageId]);

  const toggle = (id: string) =>
    setExpandedSections(prev => ({ ...prev, [id]: !prev[id] }));

  const filteredSections = DOC_SECTIONS.map(section => ({
    ...section,
    items: section.items.filter(item =>
      search === "" || item.label.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter(s => s.items.length > 0 || search === "");

  const nav = (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-950">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <span className="text-zinc-800 dark:text-zinc-200" style={{ fontSize: "15px", fontWeight: 600 }}>
          Documentation
        </span>
        <button
          onClick={onMobileClose}
          className="md:hidden p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
        >
          <X size={18} />
        </button>
      </div>

      {/* Search */}
      <div className="px-3 py-3 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700">
          <Search size={14} className="text-zinc-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search docs…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 bg-transparent outline-none text-zinc-700 dark:text-zinc-300 placeholder:text-zinc-400"
            style={{ fontSize: "14px" }}
          />
          {search && (
            <button onClick={() => setSearch("")}>
              <X size={12} className="text-zinc-400 hover:text-zinc-600" />
            </button>
          )}
        </div>
      </div>

      {/* Nav items */}
      <div className="flex-1 overflow-y-auto py-2">
        {filteredSections.map(section => {
          if (section.id === "overview") {
            // Render as a flat link
            return (
              <button
                key={section.id}
                onClick={() => { onNavigate("overview"); onMobileClose(); }}
                className={`w-full flex items-center gap-2.5 px-4 py-2 transition-colors ${
                  activePageId === "overview"
                    ? "text-[#009900] dark:text-[#00cc00]"
                    : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                }`}
                style={{ fontSize: "14px" }}
              >
                <section.icon size={15} className="flex-shrink-0 opacity-60" />
                <span>Overview</span>
              </button>
            );
          }

          const isOpen = search !== "" || expandedSections[section.id];
          const hasActive = section.items.some(i => i.id === activePageId);

          return (
            <div key={section.id} className="mb-0.5">
              {/* Section header */}
              <button
                onClick={() => toggle(section.id)}
                className={`w-full flex items-center gap-2.5 px-4 py-2 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50 ${
                  hasActive ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-600 dark:text-zinc-400"
                }`}
                style={{ fontSize: "13.5px", fontWeight: hasActive ? 600 : 500 }}
              >
                <section.icon size={14} className="flex-shrink-0 opacity-60" />
                <span className="flex-1 text-left">{section.label}</span>
                <ChevronDown
                  size={13}
                  className={`flex-shrink-0 transition-transform duration-200 ${isOpen ? "" : "-rotate-90"}`}
                />
              </button>

              {/* Items */}
              {isOpen && (
                <div className="pb-1">
                  {section.items.map(item => (
                    <button
                      key={item.id}
                      onClick={() => { onNavigate(item.id); onMobileClose(); }}
                      className={`w-full flex items-center gap-2 pl-10 pr-3 py-1.5 transition-colors ${
                        activePageId === item.id
                          ? "text-[#009900] dark:text-[#00cc00] bg-green-50/60 dark:bg-green-950/20"
                          : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                      }`}
                      style={{ fontSize: "13.5px" }}
                    >
                      {activePageId === item.id && (
                        <span className="absolute left-3 w-0.5 h-4 bg-[#009900] rounded-full" />
                      )}
                      <span className="flex-1 text-left">{item.label}</span>
                      {item.badge && (
                        <span
                          className="px-1.5 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300"
                          style={{ fontSize: "10px" }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div style={{ display: "contents" }}>
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-col w-[240px] min-w-[240px] border-r border-zinc-100 dark:border-zinc-800 h-full overflow-hidden">
        {nav}
      </div>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={onMobileClose} />
          <div className="relative w-[280px] h-full bg-white dark:bg-zinc-950 shadow-2xl flex flex-col overflow-hidden">
            {nav}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Documentation View ──────────────────────────────────────────────────

interface DocumentationViewProps {
  darkMode?: boolean;
  standalone?: boolean;
}

export function DocumentationView({ darkMode, standalone }: DocumentationViewProps) {
  const [activePageId, setActivePageId] = useState("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Scroll to top on page change
  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, [activePageId]);

  // Current page metadata
  const currentPageIndex = ALL_PAGES.findIndex(p => p.id === activePageId);
  const currentPage = ALL_PAGES[currentPageIndex];
  const prevPage = currentPageIndex > 0 ? ALL_PAGES[currentPageIndex - 1] : null;
  const nextPage = currentPageIndex < ALL_PAGES.length - 1 ? ALL_PAGES[currentPageIndex + 1] : null;

  // TOC for right sidebar
  const toc = PAGE_TOC[activePageId] ?? [];

  // Breadcrumb section label
  const sectionLabel = DOC_SECTIONS.find(s => s.items.some(i => i.id === activePageId))?.label ?? "Documentation";

  // Page title
  const pageTitle = currentPage?.label ?? "Overview";

  // Render page content
  const renderContent = () => {
    if (activePageId === "overview") return <OverviewPage />;
    if (activePageId === "quick-start") return <QuickStartPage />;
    if (activePageId === "faq") return <FAQPage />;
    return <GenericPage title={pageTitle} />;
  };

  return (
    <div className="flex h-full w-full bg-white dark:bg-zinc-950 overflow-hidden flex-col">
      {/* Standalone top bar */}
      {standalone && (
        <div className="flex-shrink-0 flex items-center gap-4 px-5 py-3 border-b border-zinc-200 bg-white">
          <a
            href={window.location.origin + window.location.pathname}
            className="flex items-center gap-1.5 text-zinc-400 hover:text-zinc-700 transition-colors"
            style={{ fontSize: "13px" }}
          >
            <ArrowLeft size={14} />
            Back to Listyo
          </a>
          <span className="text-zinc-200 select-none">|</span>
          <span className="text-zinc-700" style={{ fontSize: "14px", fontWeight: 600 }}>
            Documentation
          </span>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Doc left nav */}
        <DocSidebar
          activePageId={activePageId}
          onNavigate={setActivePageId}
          mobileOpen={mobileNavOpen}
          onMobileClose={() => setMobileNavOpen(false)}
        />

        {/* Main content area */}
        <div ref={contentRef} className="flex-1 overflow-y-auto min-w-0">
          {/* Top bar */}
          <div className="sticky top-0 z-10 flex items-center gap-3 px-6 py-3 border-b border-zinc-100 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-sm">
            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileNavOpen(true)}
              className="md:hidden p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <Menu size={18} />
            </button>

            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-zinc-400 dark:text-zinc-500 min-w-0" style={{ fontSize: "13px" }}>
              <span>Docs</span>
              <ChevronRight size={12} className="flex-shrink-0" />
              <span className="text-zinc-500 dark:text-zinc-400 truncate">{sectionLabel}</span>
              <ChevronRight size={12} className="flex-shrink-0" />
              <span className="text-zinc-700 dark:text-zinc-300 truncate">{pageTitle}</span>
            </nav>

            <div className="flex-1" />

            {/* External link placeholder */}
            <a
              href="#"
              className="hidden sm:flex items-center gap-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
              style={{ fontSize: "13px" }}
            >
              <ExternalLink size={13} />
              <span>Edit this page</span>
            </a>
          </div>

          {/* Content + right TOC layout */}
          <div className="flex gap-0 max-w-full">
            {/* Page body */}
            <div className="flex-1 min-w-0 px-8 py-8 max-w-3xl">
              {/* Page title */}
              <h1
                className="text-zinc-900 dark:text-zinc-50 mb-2"
                style={{ fontSize: "30px", fontWeight: 700, lineHeight: "1.25" }}
              >
                {pageTitle}
              </h1>

              {/* Content */}
              {renderContent()}

              {/* Prev / Next navigation */}
              <div className="flex items-center justify-between gap-4 mt-12 pt-6 border-t border-zinc-200 dark:border-zinc-700">
                {prevPage ? (
                  <button
                    onClick={() => setActivePageId(prevPage.id)}
                    className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors group"
                  >
                    <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
                    <div className="text-left">
                      <p style={{ fontSize: "11px" }} className="text-zinc-400 dark:text-zinc-500 mb-0.5">Previous</p>
                      <p style={{ fontSize: "14px" }} className="font-medium">{prevPage.label}</p>
                    </div>
                  </button>
                ) : <div />}

                {nextPage && (
                  <button
                    onClick={() => setActivePageId(nextPage.id)}
                    className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors group text-right"
                  >
                    <div>
                      <p style={{ fontSize: "11px" }} className="text-zinc-400 dark:text-zinc-500 mb-0.5">Next</p>
                      <p style={{ fontSize: "14px" }} className="font-medium">{nextPage.label}</p>
                    </div>
                    <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
                  </button>
                )}
              </div>

              {/* Footer spacer */}
              <div className="h-16" />
            </div>

            {/* Right TOC — desktop only */}
            {toc.length > 0 && (
              <div className="hidden xl:block w-[200px] flex-shrink-0 pt-8 pr-6 pl-4">
                <div className="sticky top-[57px]">
                  <p
                    className="text-zinc-400 dark:text-zinc-500 mb-3 tracking-wider uppercase"
                    style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.08em" }}
                  >
                    On this page
                  </p>
                  <nav className="space-y-1">
                    {toc.map(item => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={`block py-1 transition-colors text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 ${
                          item.level === 3 ? "pl-3" : ""
                        }`}
                        style={{ fontSize: "13px", lineHeight: "1.5" }}
                      >
                        {item.label}
                      </a>
                    ))}
                  </nav>

                  <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                    <p
                      className="text-zinc-400 dark:text-zinc-500 mb-2"
                      style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}
                    >
                      Community
                    </p>
                    {[
                      { label: "Discord", icon: Globe },
                      { label: "GitHub", icon: ExternalLink },
                      { label: "Forum",  icon: HelpCircle },
                    ].map(link => (
                      <a
                        key={link.label}
                        href="#"
                        className="flex items-center gap-1.5 py-1 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
                        style={{ fontSize: "13px" }}
                      >
                        <link.icon size={12} />
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}