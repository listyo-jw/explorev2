import { X } from "lucide-react";

interface FontPreviewProps {
  onClose: () => void;
}

export function FontPreview({ onClose }: FontPreviewProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-4xl mx-4 bg-white rounded-lg shadow-xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Font Preview: Helvetica Neue</h2>
            <p className="text-sm text-gray-600 mt-1">See how it looks in your Listyo dashboard</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preview Content */}
        <div className="p-6 space-y-8" style={{ fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif" }}>
          {/* Typography Scale */}
          <section>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
              Typography Scale
            </h3>
            <div className="space-y-3">
              <div className="text-4xl font-bold">Dashboard Overview</div>
              <div className="text-3xl font-semibold">Recent Listings</div>
              <div className="text-2xl font-semibold">Property Details</div>
              <div className="text-xl font-medium">Section Header</div>
              <div className="text-lg">Large body text - The quick brown fox jumps over the lazy dog</div>
              <div className="text-base">Base body text - The quick brown fox jumps over the lazy dog</div>
              <div className="text-sm">Small text - The quick brown fox jumps over the lazy dog</div>
              <div className="text-xs text-gray-600">Extra small - Labels and captions</div>
            </div>
          </section>

          {/* Font Weights */}
          <section>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
              Font Weights
            </h3>
            <div className="space-y-2">
              <div className="text-lg font-light">Light (300) - Listyo Dashboard</div>
              <div className="text-lg font-normal">Regular (400) - Listyo Dashboard</div>
              <div className="text-lg font-medium">Medium (500) - Listyo Dashboard</div>
              <div className="text-lg font-semibold">Semibold (600) - Listyo Dashboard</div>
              <div className="text-lg font-bold">Bold (700) - Listyo Dashboard</div>
            </div>
          </section>

          {/* UI Components */}
          <section>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
              In UI Components
            </h3>
            <div className="space-y-4">
              {/* Button Group */}
              <div className="flex gap-3">
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
                  Primary Button
                </button>
                <button className="px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                  Secondary Button
                </button>
                <button className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors">
                  Ghost Button
                </button>
              </div>

              {/* Card Example */}
              <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-lg">Modern 2BR Apartment</h4>
                    <p className="text-sm text-gray-600">Austin, TX · Posted 2 hours ago</p>
                  </div>
                  <div className="text-xl font-bold text-blue-600">$2,400</div>
                </div>
                <p className="text-sm text-gray-700">
                  Beautiful apartment in downtown Austin with modern amenities, 
                  walking distance to restaurants and entertainment.
                </p>
                <div className="flex gap-2">
                  <span className="px-2 py-1 bg-gray-100 rounded text-xs font-medium">2 beds</span>
                  <span className="px-2 py-1 bg-gray-100 rounded text-xs font-medium">2 baths</span>
                  <span className="px-2 py-1 bg-gray-100 rounded text-xs font-medium">1,200 sqft</span>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4">
                <div className="border border-gray-200 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-gray-900">248</div>
                  <div className="text-sm text-gray-600 mt-1">Active Listings</div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-gray-900">1,429</div>
                  <div className="text-sm text-gray-600 mt-1">Total Views</div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-gray-900">86</div>
                  <div className="text-sm text-gray-600 mt-1">Saved Items</div>
                </div>
              </div>

              {/* Form Input */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Search Location
                </label>
                <input
                  type="text"
                  placeholder="Enter city or zip code"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  defaultValue="Austin Metro Area"
                />
              </div>

              {/* Navigation Items */}
              <div className="space-y-1">
                <div className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg font-medium">
                  Explore
                </div>
                <div className="px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium">
                  Messages
                </div>
                <div className="px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium">
                  Saved
                </div>
              </div>
            </div>
          </section>

          {/* Numbers & Data */}
          <section>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
              Numbers & Data Display
            </h3>
            <div className="space-y-3">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold">$1,850</span>
                <span className="text-sm text-gray-600">/month</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-semibold">24.5k</span>
                <span className="text-sm text-green-600">+12.3%</span>
              </div>
              <div className="text-sm text-gray-600">
                0123456789 · Price listings, metrics, and data
              </div>
            </div>
          </section>
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            This preview uses Helvetica Neue (system font)
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Looks Good!
            </button>
          </div>
        </div>
      </div>

      {/* Helvetica Neue is a system font - no import needed */}
    </div>
  );
}
