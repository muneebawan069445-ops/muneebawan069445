"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/stores/useStore";
import { fetchNASAImages } from "@/lib/api";
import type { NASAImage } from "@/types/satellite";

type Tab = "info" | "blueprints" | "images";

export default function SatelliteDetailPanel() {
  const { selectedSatellite, setSelectedSatellite, setIsPovMode, isPovMode } =
    useStore();
  const [activeTab, setActiveTab] = useState<Tab>("info");
  const [nasaImages, setNasaImages] = useState<NASAImage[]>([]);
  const [loadingImages, setLoadingImages] = useState(false);

  const handleTabChange = useCallback(
    (tab: Tab) => {
      setActiveTab(tab);
      if (tab === "images" && selectedSatellite) {
        setLoadingImages(true);
        fetchNASAImages(selectedSatellite.name.split(" ")[0])
          .then((data) => setNasaImages(data.images || []))
          .catch(() => setNasaImages([]))
          .finally(() => setLoadingImages(false));
      }
    },
    [selectedSatellite]
  );

  const handleClose = () => {
    setSelectedSatellite(null);
    setIsPovMode(false);
  };

  return (
    <AnimatePresence>
      {selectedSatellite && (
        <motion.div
          className="fixed top-12 right-0 bottom-0 w-96 z-30 glass-panel-strong flex flex-col"
          initial={{ x: 384 }}
          animate={{ x: 0 }}
          exit={{ x: 384 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
        >
          <div className="flex items-center justify-between p-3 border-b border-border-glass">
            <div className="flex-1 min-w-0">
              <h2 className="text-sm font-bold font-mono text-cyan truncate glow-text-cyan">
                {selectedSatellite.name}
              </h2>
              <p className="text-[10px] font-mono text-text-secondary">
                NORAD ID: {selectedSatellite.norad_id} | {selectedSatellite.object_type}
              </p>
            </div>
            <button
              onClick={handleClose}
              className="p-1 hover:bg-neon-red/10 rounded transition-colors text-text-secondary hover:text-neon-red"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="flex border-b border-border-glass">
            {(["info", "blueprints", "images"] as Tab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`flex-1 py-2 text-[10px] font-mono tracking-wider transition-colors ${
                  activeTab === tab
                    ? "text-cyan border-b-2 border-cyan bg-cyan/5"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {tab === "images" ? "ASLI TASVEER" : tab.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {activeTab === "info" && (
              <InfoTab satellite={selectedSatellite} />
            )}
            {activeTab === "blueprints" && (
              <BlueprintsTab satellite={selectedSatellite} />
            )}
            {activeTab === "images" && (
              <ImagesTab images={nasaImages} loading={loadingImages} />
            )}
          </div>

          <div className="p-3 border-t border-border-glass">
            <button
              onClick={() => setIsPovMode(!isPovMode)}
              className={`w-full py-2.5 rounded-lg text-xs font-mono font-bold tracking-wider transition-all ${
                isPovMode
                  ? "bg-neon-red/20 border border-neon-red/40 text-neon-red hover:bg-neon-red/30"
                  : "bg-cyan/10 border border-cyan/30 text-cyan hover:bg-cyan/20 glow-cyan"
              }`}
            >
              {isPovMode ? "EXIT POV MODE" : "GO ORBIT - SATELLITE POV"}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function InfoTab({ satellite }: { satellite: NonNullable<ReturnType<typeof useStore.getState>["selectedSatellite"]> }) {
  const fields = [
    { label: "Official Name", value: satellite.name },
    { label: "NORAD ID", value: String(satellite.norad_id) },
    { label: "International Designator", value: satellite.intl_designator || "N/A" },
    { label: "Owner/Country", value: satellite.country },
    { label: "Launch Year", value: String(satellite.launch_year) },
    { label: "Object Type", value: satellite.object_type === "PAY" ? "Payload" : satellite.object_type === "DEB" ? "Debris" : satellite.object_type === "R/B" ? "Rocket Body" : satellite.object_type },
    { label: "Group", value: satellite.group || "N/A" },
    { label: "Latitude", value: `${satellite.lat.toFixed(4)}°` },
    { label: "Longitude", value: `${satellite.lon.toFixed(4)}°` },
    { label: "Altitude", value: `${satellite.alt.toFixed(1)} km` },
    { label: "Speed", value: `${satellite.speed.toFixed(3)} km/s` },
  ];

  return (
    <div className="space-y-2">
      {fields.map((f) => (
        <div key={f.label} className="flex justify-between items-center py-1.5 border-b border-border-glass/50">
          <span className="text-[10px] font-mono text-text-secondary">{f.label}</span>
          <span className="text-xs font-mono text-text-primary">{f.value}</span>
        </div>
      ))}

      <div className="mt-4 p-3 glass-panel rounded-lg">
        <div className="text-[10px] font-mono text-text-secondary mb-2">MISSION PAYLOAD</div>
        <p className="text-xs text-text-secondary leading-relaxed">
          {getMissionDescription(satellite.name, satellite.group)}
        </p>
      </div>
    </div>
  );
}

function BlueprintsTab({ satellite }: { satellite: NonNullable<ReturnType<typeof useStore.getState>["selectedSatellite"]> }) {
  return (
    <div className="space-y-4">
      <div className="glass-panel rounded-lg p-4">
        <div className="text-[10px] font-mono text-text-secondary mb-3">STRUCTURAL SCHEMATIC</div>
        <div className="aspect-square bg-bg-primary/50 rounded border border-border-glass flex items-center justify-center">
          <SchematicSVG name={satellite.name} />
        </div>
      </div>
      <div className="glass-panel rounded-lg p-4">
        <div className="text-[10px] font-mono text-text-secondary mb-2">ORBITAL PARAMETERS</div>
        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
          <div className="bg-bg-primary/30 p-2 rounded">
            <div className="text-text-secondary">Perigee</div>
            <div className="text-cyan">{(satellite.alt * 0.95).toFixed(0)} km</div>
          </div>
          <div className="bg-bg-primary/30 p-2 rounded">
            <div className="text-text-secondary">Apogee</div>
            <div className="text-cyan">{(satellite.alt * 1.05).toFixed(0)} km</div>
          </div>
          <div className="bg-bg-primary/30 p-2 rounded">
            <div className="text-text-secondary">Period</div>
            <div className="text-cyan">{(90 + satellite.alt * 0.01).toFixed(1)} min</div>
          </div>
          <div className="bg-bg-primary/30 p-2 rounded">
            <div className="text-text-secondary">Velocity</div>
            <div className="text-cyan">{satellite.speed.toFixed(2)} km/s</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ImagesTab({ images, loading }: { images: NASAImage[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-6 h-6 border-2 border-cyan/30 border-t-cyan rounded-full animate-spin" />
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div className="text-center py-12 text-text-secondary text-xs font-mono">
        No images found via NASA Open API
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {images.map((img) => (
        <div key={img.nasa_id} className="glass-panel rounded-lg overflow-hidden">
          {img.thumbnail && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={img.thumbnail}
              alt={img.title}
              className="w-full h-40 object-cover"
              loading="lazy"
            />
          )}
          <div className="p-2">
            <div className="text-xs font-mono text-text-primary truncate">{img.title}</div>
            <div className="text-[10px] font-mono text-text-secondary mt-1">
              {img.date ? new Date(img.date).toLocaleDateString() : ""}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function SchematicSVG({ name }: { name: string }) {
  const isStarlink = name.includes("STARLINK");
  const isISS = name.includes("ISS") || name.includes("ZARYA");

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full opacity-60">
      <defs>
        <linearGradient id="schematicGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0088ff" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      {isISS ? (
        <g>
          <rect x="60" y="85" width="80" height="30" fill="none" stroke="#00f0ff" strokeWidth="0.5" opacity="0.6" />
          <rect x="20" y="92" width="160" height="16" fill="none" stroke="#00f0ff" strokeWidth="0.5" opacity="0.4" />
          <rect x="90" y="40" width="20" height="120" fill="none" stroke="#00f0ff" strokeWidth="0.5" opacity="0.3" />
          <circle cx="100" cy="100" r="5" fill="none" stroke="#00f0ff" strokeWidth="0.5" />
          <text x="100" y="180" textAnchor="middle" fill="#00f0ff" fontSize="6" fontFamily="monospace">ISS BLUEPRINT</text>
        </g>
      ) : isStarlink ? (
        <g>
          <rect x="70" y="80" width="60" height="40" fill="none" stroke="#00f0ff" strokeWidth="0.5" opacity="0.6" rx="2" />
          <rect x="30" y="90" width="40" height="20" fill="url(#schematicGrad)" stroke="#00f0ff" strokeWidth="0.5" opacity="0.4" />
          <rect x="130" y="90" width="40" height="20" fill="url(#schematicGrad)" stroke="#00f0ff" strokeWidth="0.5" opacity="0.4" />
          <circle cx="100" cy="100" r="3" fill="none" stroke="#00f0ff" strokeWidth="0.5" />
          <text x="100" y="180" textAnchor="middle" fill="#00f0ff" fontSize="6" fontFamily="monospace">STARLINK SCHEMATIC</text>
        </g>
      ) : (
        <g>
          <rect x="80" y="60" width="40" height="80" fill="none" stroke="#00f0ff" strokeWidth="0.5" opacity="0.6" rx="2" />
          <rect x="40" y="80" width="40" height="12" fill="url(#schematicGrad)" stroke="#00f0ff" strokeWidth="0.5" opacity="0.4" />
          <rect x="120" y="80" width="40" height="12" fill="url(#schematicGrad)" stroke="#00f0ff" strokeWidth="0.5" opacity="0.4" />
          <circle cx="100" cy="70" r="8" fill="none" stroke="#00f0ff" strokeWidth="0.5" opacity="0.4" />
          <text x="100" y="180" textAnchor="middle" fill="#00f0ff" fontSize="6" fontFamily="monospace">SATELLITE SCHEMATIC</text>
        </g>
      )}
    </svg>
  );
}

function getMissionDescription(name: string, group: string): string {
  const n = name.toUpperCase();
  if (n.includes("ISS") || n.includes("ZARYA"))
    return "International Space Station - a multinational research laboratory in low Earth orbit. Conducts microgravity research in biology, physics, astronomy, and meteorology.";
  if (n.includes("STARLINK"))
    return "SpaceX Starlink constellation satellite providing high-speed, low-latency broadband internet connectivity worldwide.";
  if (n.includes("GPS") || n.includes("NAVSTAR"))
    return "Global Positioning System satellite operated by the U.S. Space Force. Provides geolocation and time information.";
  if (n.includes("HUBBLE") || n.includes("HST"))
    return "Hubble Space Telescope - NASA/ESA orbital observatory. Captures high-resolution images of distant galaxies, nebulae, and stars.";
  if (n.includes("GOES"))
    return "Geostationary Operational Environmental Satellite. Monitors weather, severe storms, and space environment.";
  if (n.includes("TIANGONG"))
    return "Chinese Space Station (Tiangong) - China's modular space station in low Earth orbit for scientific research.";
  if (n.includes("SPUTNIK"))
    return "Sputnik 1 - the first artificial satellite, launched by the Soviet Union on October 4, 1957.";
  if (group === "military")
    return "Classified military reconnaissance or communications satellite. Operated by national defense agencies.";
  if (group === "weather")
    return "Meteorological observation satellite. Monitors atmospheric conditions and environmental changes.";
  if (group === "debris")
    return "Orbital debris fragment. Tracked for collision avoidance by space surveillance networks.";
  return "Artificial satellite in Earth orbit. Tracking data provided via TLE propagation.";
}
