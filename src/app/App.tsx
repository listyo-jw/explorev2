/**
 * App.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Root entry point.
 *
 * Special standalone pages (?docs=1, ?font=preview) are checked first so they
 * bypass the router entirely — they're opened in new tabs anyway.
 *
 * Everything else goes through RouterProvider → MainLayout → route component.
 */
import { RouterProvider } from "react-router";
import { router }               from "./routes";
import { AppProvider }          from "./AppContext";
import { LikedListingsProvider } from "./contexts/LikedListingsContext";
import { MobileSidebarProvider } from "./contexts/MobileSidebarContext";
import { FontPreview }          from "./components/FontPreview";
import { DocumentationView }    from "./components/DocumentationView";
import { useState }             from "react";

// ── Set document language for accessibility and screen readers ─────────────────
document.documentElement.lang = "en";

// ── Standalone docs page (opened in new tab via ?docs=1) ──────────────────────
function DocsApp() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white">
      <DocumentationView standalone />
    </div>
  );
}

// ── Font preview page (?font=preview) ─────────────────────────────────────────
function FontPreviewApp() {
  const [showPreview, setShowPreview] = useState(true);

  if (!showPreview) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-100">
        <button
          onClick={() => setShowPreview(true)}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          style={{ fontFamily: "var(--font-family-base)" }}
        >
          Show Font Preview
        </button>
      </div>
    );
  }

  return <FontPreview onClose={() => setShowPreview(false)} />;
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function App() {
  const params = new URLSearchParams(window.location.search);

  if (params.get("font") === "preview") return <FontPreviewApp />;
  if (params.get("docs") === "1")       return <DocsApp />;

  return (
    <LikedListingsProvider>
      <AppProvider>
        <MobileSidebarProvider>
          <RouterProvider router={router} />
        </MobileSidebarProvider>
      </AppProvider>
    </LikedListingsProvider>
  );
}