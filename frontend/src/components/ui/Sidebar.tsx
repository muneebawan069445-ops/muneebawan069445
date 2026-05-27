"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/stores/useStore";
import type { CategoryFilter } from "@/types/satellite";

const CATEGORIES: { id: CategoryFilter; label: string; icon: string }[] = [
  { id: "all", label: "All Active", icon: "O" },
  { id: "debris", label: "Space Debris", icon: "X" },
  { id: "starlink", label: "Starlink", icon: "S" },
  { id: "military", label: "Military/Spy", icon: "M" },
  { id: "weather", label: "Weather/Science", icon: "W" },
  { id: "gps", label: "GPS/Navigation", icon: "G" },
  { id: "science", label: "Scientific", icon: "R" },
];

export default function Sidebar() {
  const {
    showSidebar,
    setShowSidebar,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    satellites,
    setSelectedSatellite,
    showPassPredictor,
    setShowPassPredictor,
  } = useStore();

  const [searchResults, setSearchResults] = useState(false);

  const filteredSats = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toUpperCase();
    return satellites
      .filter(
        (s) =>
          s.name.toUpperCase().includes(q) ||
          String(s.norad_id).includes(q) ||
          s.intl_designator.toUpperCase().includes(q) ||
          s.country.toUpperCase().includes(q)
      )
      .slice(0, 50);
  }, [searchQuery, satellites]);

  return (
    <>
      <button
        onClick={() => setShowSidebar(!showSidebar)}
        className="fixed top-14 left-2 z-40 glass-panel p-2 rounded-lg hover:border-cyan/30 transition-colors"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00f0ff" strokeWidth="2">
          {showSidebar ? (
            <path d="M19 12H5M12 19l-7-7 7-7" />
          ) : (
            <path d="M3 12h18M12 5l7 7-7 7" />
          )}
        </svg>
      </button>

      <AnimatePresence>
        {showSidebar && (
          <motion.aside
            className="fixed top-12 left-0 bottom-0 w-72 z-30 glass-panel-strong flex flex-col"
            initial={{ x: -288 }}
            animate={{ x: 0 }}
            exit={{ x: -288 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
          >
            <div className="p-3 border-b border-border-glass">
              <div className="relative">
                <svg
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-secondary"
                  width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  placeholder="Search by Name, NORAD ID, Country..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchResults(e.target.value.length > 0);
                  }}
                  className="w-full bg-bg-primary/60 border border-border-glass rounded-lg pl-8 pr-3 py-2 text-xs font-mono text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-cyan/40 transition-colors"
                />
              </div>
            </div>

            {searchResults && searchQuery.trim() ? (
              <div className="flex-1 overflow-y-auto p-2">
                <div className="text-[10px] font-mono text-text-secondary px-2 py-1 mb-1">
                  {filteredSats.length} RESULTS
                </div>
                {filteredSats.map((sat) => (
                  <button
                    key={sat.norad_id}
                    onClick={() => {
                      setSelectedSatellite(sat);
                      setSearchResults(false);
                      setSearchQuery("");
                    }}
                    className="w-full text-left px-2 py-1.5 rounded hover:bg-cyan/5 border border-transparent hover:border-border-glass transition-all group"
                  >
                    <div className="text-xs font-mono text-text-primary group-hover:text-cyan truncate">
                      {sat.name}
                    </div>
                    <div className="text-[10px] font-mono text-text-secondary">
                      NORAD: {sat.norad_id} | ALT: {sat.alt.toFixed(0)}km
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto">
                <div className="p-3">
                  <div className="text-[10px] font-mono text-text-secondary tracking-wider mb-2">
                    FILTER LAYERS
                  </div>
                  <div className="space-y-1">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setCategoryFilter(cat.id)}
                        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs font-mono transition-all ${
                          categoryFilter === cat.id
                            ? "bg-cyan/10 border border-cyan/30 text-cyan"
                            : "border border-transparent hover:border-border-glass text-text-secondary hover:text-text-primary"
                        }`}
                      >
                        <span
                          className={`w-5 h-5 flex items-center justify-center rounded text-[10px] ${
                            categoryFilter === cat.id
                              ? "bg-cyan/20 text-cyan"
                              : "bg-bg-primary/40 text-text-secondary"
                          }`}
                        >
                          {cat.icon}
                        </span>
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 border-t border-border-glass">
                  <button
                    onClick={() => setShowPassPredictor(!showPassPredictor)}
                    className="w-full flex items-center gap-2 px-2 py-2 rounded text-xs font-mono text-neon-green hover:bg-neon-green/5 border border-transparent hover:border-neon-green/20 transition-all"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    OVERHEAD PASS PREDICTOR
                  </button>
                </div>

                <div className="p-3 border-t border-border-glass">
                  <div className="text-[10px] font-mono text-text-secondary tracking-wider mb-2">
                    LIVE SATELLITE LIST
                  </div>
                  <div className="space-y-0.5 max-h-60 overflow-y-auto">
                    {satellites.slice(0, 100).map((sat) => (
                      <button
                        key={sat.norad_id}
                        onClick={() => setSelectedSatellite(sat)}
                        className="w-full text-left px-2 py-1 rounded hover:bg-cyan/5 text-[10px] font-mono text-text-secondary hover:text-cyan transition-colors truncate"
                      >
                        {sat.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
