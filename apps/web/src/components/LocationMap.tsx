import { AnimatePresence, motion } from "framer-motion";
import { MapPin, ArrowUpRight } from "lucide-react";
import { useState } from "react";

/**
 * Schematic location map (not to scale). For production, swap for an embedded
 * Google Maps / Mapbox view with the plant's verified coordinates.
 */
export function LocationMap({ legalName, address, mapsUrl }: { legalName: string; address: string[]; mapsUrl?: string }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-forest-900 text-white">
      <svg viewBox="0 0 800 480" className="block h-auto w-full" role="img" aria-label="Schematic map showing AIF in the Kigali Special Economic Zone, north-east of Kigali city centre">
        <defs>
          <radialGradient id="glow" cx="62%" cy="40%" r="40%">
            <stop offset="0" stopColor="#E3A72F" stopOpacity="0.28" />
            <stop offset="1" stopColor="#E3A72F" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="480" fill="#0E3A2C" />
        {/* hill contours */}
        {Array.from({ length: 9 }).map((_, i) => (
          <ellipse key={i} cx={210} cy={300} rx={60 + i * 34} ry={34 + i * 20} fill="none" stroke="#ffffff" strokeOpacity={0.06} />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <ellipse key={"b" + i} cx={640} cy={120} rx={40 + i * 30} ry={26 + i * 16} fill="none" stroke="#ffffff" strokeOpacity={0.05} />
        ))}
        <rect width="800" height="480" fill="url(#glow)" />
        {/* roads */}
        <path d="M60 380 C 200 330, 300 290, 420 230 S 640 150, 760 110" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="3" />
        <path d="M180 60 C 230 160, 260 260, 300 460" fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="2" />
        <path d="M480 470 C 500 380, 500 300, 500 200" fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="2" strokeDasharray="6 6" />
        {/* SEZ zone */}
        <path d="M455 150 L 560 128 L 590 205 L 492 238 Z" fill="#E3A72F" fillOpacity="0.14" stroke="#E3A72F" strokeOpacity="0.6" strokeDasharray="5 4" />
        <text x="470" y="122" fill="#F5DA97" fontSize="12" fontFamily="JetBrains Mono, monospace" letterSpacing="1.5">KIGALI SEZ</text>
        {/* places */}
        <circle cx="235" cy="320" r="5" fill="#fff" fillOpacity="0.8" />
        <text x="250" y="325" fill="#fff" fillOpacity="0.75" fontSize="14" fontFamily="Hanken Grotesk, sans-serif">Kigali city centre</text>
        <circle cx="500" cy="400" r="5" fill="#fff" fillOpacity="0.6" />
        <text x="515" y="405" fill="#fff" fillOpacity="0.6" fontSize="14" fontFamily="Hanken Grotesk, sans-serif">Kigali International Airport</text>
      </svg>

      {/* Pin */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="map-card"
        aria-label="Africa Improved Foods location details"
        className="absolute left-[65.5%] top-[37%] -translate-x-1/2 -translate-y-full"
      >
        <span className="absolute left-1/2 top-full h-4 w-4 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-maize/60 motion-reduce:hidden" aria-hidden="true" />
        <span className="relative grid h-11 w-11 place-items-center rounded-full bg-maize text-forest-950 shadow-menu transition-transform hover:scale-110">
          <MapPin className="h-5 w-5" aria-hidden="true" />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="map-card"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="relative m-4 rounded-2xl bg-white p-5 text-ink shadow-menu sm:absolute sm:bottom-4 sm:left-4 sm:m-0 sm:max-w-xs"
          >
            <p className="font-display text-lg font-medium text-forest-900">{legalName}</p>
            <p className="mt-1 text-sm text-sage">{address.join(", ")}</p>
            <a href={mapsUrl || "#"} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-forest">
              <span className="link-underline">Open in Google Maps</span> <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="proto-note absolute right-4 top-4 rounded-full bg-black/30 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/80">Schematic · not to scale</p>
    </div>
  );
}
