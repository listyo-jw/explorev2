import { Camera, MapPin, DollarSign, ChevronRight } from "lucide-react";

interface CreateListingLandingProps {
  onStart: () => void;
}

export function CreateListingLanding({ onStart }: CreateListingLandingProps) {
  return (
    <div className="h-full w-full overflow-y-auto bg-gradient-to-br from-zinc-50 to-white dark:from-zinc-950 dark:to-zinc-900">
      <div className="max-w-4xl mx-auto px-6 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 
            className="text-zinc-900 dark:text-white mb-3"
            style={{ fontSize: "clamp(32px, 4vw, 48px)", fontWeight: 800, lineHeight: 1.1 }}
          >
            Sell anything in 3 easy steps
          </h1>
          <p 
            className="text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto"
            style={{ fontSize: "clamp(16px, 1.5vw, 18px)", lineHeight: 1.6 }}
          >
            List your item for free and connect with local buyers in minutes
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {/* Step 1: Take Photos */}
          <div className="flex flex-col items-center text-center">
            <div className="relative mb-6">
              {/* Retro Camera Illustration */}
              <svg width="200" height="200" viewBox="0 0 200 200" fill="none" className="mb-4">
                {/* Camera body */}
                <rect x="40" y="70" width="120" height="80" rx="8" fill="#3b82f6" className="dark:opacity-90"/>
                <rect x="40" y="70" width="120" height="80" rx="8" fill="url(#cameraGradient)" opacity="0.3"/>
                
                {/* Lens */}
                <circle cx="100" cy="110" r="35" fill="#1e3a8a" className="dark:opacity-80"/>
                <circle cx="100" cy="110" r="28" fill="#60a5fa" className="dark:opacity-70"/>
                <circle cx="100" cy="110" r="20" fill="#1e3a8a" className="dark:opacity-60"/>
                <circle cx="95" cy="105" r="8" fill="#93c5fd" opacity="0.6"/>
                
                {/* Viewfinder */}
                <rect x="125" y="50" width="25" height="15" rx="3" fill="#3b82f6" className="dark:opacity-80"/>
                <rect x="128" y="53" width="19" height="9" rx="2" fill="#1e3a8a" className="dark:opacity-60"/>
                
                {/* Flash */}
                <circle cx="140" cy="85" r="6" fill="#fbbf24" className="dark:opacity-80"/>
                <circle cx="140" cy="85" r="4" fill="#fef3c7"/>
                
                {/* Shutter button */}
                <circle cx="60" cy="80" r="5" fill="#ef4444" className="dark:opacity-80"/>
                
                {/* Details */}
                <rect x="50" y="135" width="15" height="4" rx="2" fill="#1e3a8a" opacity="0.4"/>
                <rect x="70" y="135" width="20" height="4" rx="2" fill="#1e3a8a" opacity="0.4"/>
                
                <defs>
                  <linearGradient id="cameraGradient" x1="40" y1="70" x2="160" y2="150">
                    <stop offset="0%" stopColor="white" stopOpacity="0.3"/>
                    <stop offset="100%" stopColor="white" stopOpacity="0"/>
                  </linearGradient>
                </defs>
              </svg>
              
              <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-[#090] rounded-full flex items-center justify-center shadow-lg">
                <Camera size={24} className="text-white" />
              </div>
            </div>
            
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-[#090] text-white flex items-center justify-center font-bold" style={{ fontSize: "14px" }}>
                1
              </div>
              <h3 className="text-zinc-900 dark:text-white font-bold" style={{ fontSize: "20px" }}>
                Take Photos
              </h3>
            </div>
            
            <p className="text-zinc-600 dark:text-zinc-400" style={{ fontSize: "15px", lineHeight: 1.5 }}>
              Snap clear photos of your item from multiple angles
            </p>
          </div>

          {/* Step 2: Pick up Location */}
          <div className="flex flex-col items-center text-center">
            <div className="relative mb-6">
              {/* Map/Location Illustration */}
              <svg width="200" height="200" viewBox="0 0 200 200" fill="none" className="mb-4">
                {/* Map background */}
                <rect x="40" y="60" width="120" height="90" rx="8" fill="#f3f4f6" className="dark:fill-zinc-800"/>
                
                {/* Map grid lines */}
                <line x1="70" y1="60" x2="70" y2="150" stroke="#d1d5db" strokeWidth="1.5" className="dark:stroke-zinc-700"/>
                <line x1="100" y1="60" x2="100" y2="150" stroke="#d1d5db" strokeWidth="1.5" className="dark:stroke-zinc-700"/>
                <line x1="130" y1="60" x2="130" y2="150" stroke="#d1d5db" strokeWidth="1.5" className="dark:stroke-zinc-700"/>
                <line x1="40" y1="80" x2="160" y2="80" stroke="#d1d5db" strokeWidth="1.5" className="dark:stroke-zinc-700"/>
                <line x1="40" y1="105" x2="160" y2="105" stroke="#d1d5db" strokeWidth="1.5" className="dark:stroke-zinc-700"/>
                <line x1="40" y1="130" x2="160" y2="130" stroke="#d1d5db" strokeWidth="1.5" className="dark:stroke-zinc-700"/>
                
                {/* Roads */}
                <path d="M40 100 Q80 95 100 100 T160 105" stroke="#94a3b8" strokeWidth="3" fill="none" className="dark:stroke-zinc-600"/>
                <path d="M90 60 L95 150" stroke="#94a3b8" strokeWidth="3" className="dark:stroke-zinc-600"/>
                
                {/* Location Pin */}
                <g transform="translate(100, 90)">
                  <ellipse cx="0" cy="25" rx="12" ry="4" fill="#000000" opacity="0.2"/>
                  <path d="M0,-20 C-8,-20 -15,-13 -15,-5 C-15,5 0,20 0,20 C0,20 15,5 15,-5 C15,-13 8,-20 0,-20Z" fill="#ef4444"/>
                  <circle cx="0" cy="-5" r="6" fill="white"/>
                </g>
              </svg>
              
              <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-[#090] rounded-full flex items-center justify-center shadow-lg">
                <MapPin size={24} className="text-white" />
              </div>
            </div>
            
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-[#090] text-white flex items-center justify-center font-bold" style={{ fontSize: "14px" }}>
                2
              </div>
              <h3 className="text-zinc-900 dark:text-white font-bold" style={{ fontSize: "20px" }}>
                Pick up Location
              </h3>
            </div>
            
            <p className="text-zinc-600 dark:text-zinc-400" style={{ fontSize: "15px", lineHeight: 1.5 }}>
              Set where buyers can meet you or pick up the item
            </p>
          </div>

          {/* Step 3: Set Price */}
          <div className="flex flex-col items-center text-center">
            <div className="relative mb-6">
              {/* Game Controller Illustration */}
              <svg width="200" height="200" viewBox="0 0 200 200" fill="none" className="mb-4">
                {/* Controller body */}
                <path d="M50 90 L70 70 L130 70 L150 90 L150 120 L130 130 L70 130 L50 120 Z" fill="#6366f1" className="dark:opacity-90"/>
                <path d="M50 90 L70 70 L130 70 L150 90 L150 120 L130 130 L70 130 L50 120 Z" fill="url(#controllerGradient)" opacity="0.3"/>
                
                {/* Left grip */}
                <ellipse cx="65" cy="125" rx="15" ry="20" fill="#6366f1" className="dark:opacity-90"/>
                
                {/* Right grip */}
                <ellipse cx="135" cy="125" rx="15" ry="20" fill="#6366f1" className="dark:opacity-90"/>
                
                {/* D-pad */}
                <rect x="68" y="95" width="8" height="20" rx="2" fill="#4f46e5" className="dark:opacity-80"/>
                <rect x="64" y="99" width="16" height="12" rx="2" fill="#4f46e5" className="dark:opacity-80"/>
                
                {/* Action buttons */}
                <circle cx="125" cy="95" r="6" fill="#ef4444" className="dark:opacity-80"/>
                <circle cx="140" cy="95" r="6" fill="#fbbf24" className="dark:opacity-80"/>
                <circle cx="125" cy="110" r="6" fill="#3b82f6" className="dark:opacity-80"/>
                <circle cx="140" cy="110" r="6" fill="#10b981" className="dark:opacity-80"/>
                
                {/* Analog sticks */}
                <circle cx="85" cy="110" r="8" fill="#312e81" opacity="0.6"/>
                <circle cx="85" cy="110" r="6" fill="#4f46e5" className="dark:opacity-70"/>
                
                {/* Price tag overlay */}
                <g transform="translate(90, 50)">
                  <path d="M0,0 L25,0 L30,5 L30,20 L25,25 L0,25 Z" fill="#10b981" className="dark:opacity-90"/>
                  <circle cx="8" cy="8" r="3" fill="white" opacity="0.8"/>
                  <text x="5" y="19" fill="white" fontSize="12" fontWeight="bold">$</text>
                </g>
                
                <defs>
                  <linearGradient id="controllerGradient" x1="50" y1="70" x2="150" y2="130">
                    <stop offset="0%" stopColor="white" stopOpacity="0.4"/>
                    <stop offset="100%" stopColor="white" stopOpacity="0"/>
                  </linearGradient>
                </defs>
              </svg>
              
              <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-[#090] rounded-full flex items-center justify-center shadow-lg">
                <DollarSign size={24} className="text-white" />
              </div>
            </div>
            
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-[#090] text-white flex items-center justify-center font-bold" style={{ fontSize: "14px" }}>
                3
              </div>
              <h3 className="text-zinc-900 dark:text-white font-bold" style={{ fontSize: "20px" }}>
                Set Price & Details
              </h3>
            </div>
            
            <p className="text-zinc-600 dark:text-zinc-400" style={{ fontSize: "15px", lineHeight: 1.5 }}>
              Add a title, description, and price to finish your listing
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="flex justify-center">
          <button
            onClick={onStart}
            className="group flex items-center gap-3 bg-[#090] hover:bg-[#007700] text-white px-8 py-4 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
          >
            <span className="font-bold" style={{ fontSize: "18px" }}>
              Start Listing Now
            </span>
            <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Features */}
        <div className="mt-16 grid md:grid-cols-3 gap-6">
          <div className="text-center p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mx-auto mb-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-blue-600 dark:text-blue-400">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h4 className="text-zinc-900 dark:text-white font-semibold mb-2" style={{ fontSize: "16px" }}>
              Free to List
            </h4>
            <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "14px" }}>
              No listing fees, only pay when you sell
            </p>
          </div>

          <div className="text-center p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-green-600 dark:text-green-400">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <h4 className="text-zinc-900 dark:text-white font-semibold mb-2" style={{ fontSize: "16px" }}>
              Quick & Easy
            </h4>
            <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "14px" }}>
              List your item in under 3 minutes
            </p>
          </div>

          <div className="text-center p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mx-auto mb-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-purple-600 dark:text-purple-400">
                <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h4 className="text-zinc-900 dark:text-white font-semibold mb-2" style={{ fontSize: "16px" }}>
              Local Buyers
            </h4>
            <p className="text-zinc-500 dark:text-zinc-400" style={{ fontSize: "14px" }}>
              Connect with people in your area
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
