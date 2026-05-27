"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/stores/useStore";
import { fetchOverheadPasses } from "@/lib/api";

export default function PassPredictor() {
  const {
    showPassPredictor,
    setShowPassPredictor,
    overheadPasses,
    setOverheadPasses,
  } = useStore();
  const [loading, setLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [hasRequested, setHasRequested] = useState(false);

  const requestAndFetch = useCallback(() => {
    if (hasRequested) return;
    setHasRequested(true);

    const doFetch = (lat: number, lon: number) => {
      setLoading(true);
      fetchOverheadPasses(lat, lon)
        .then((data) => setOverheadPasses(data.passes || []))
        .catch(() => setOverheadPasses([]))
        .finally(() => setLoading(false));
    };

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => doFetch(pos.coords.latitude, pos.coords.longitude),
        () => {
          setLocationError("Location access denied. Using default (0,0).");
          doFetch(0, 0);
        }
      );
    } else {
      doFetch(0, 0);
    }
  }, [hasRequested, setOverheadPasses]);

  return (
    <AnimatePresence>
      {showPassPredictor && (
        <motion.div
          className="fixed bottom-20 left-4 z-40 w-80"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          onAnimationComplete={() => {
            if (!hasRequested) requestAndFetch();
          }}
        >
          <div className="glass-panel-strong rounded-lg overflow-hidden border border-neon-green/20">
            <div className="flex items-center justify-between px-3 py-2 bg-neon-green/5 border-b border-neon-green/20">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
                <span className="text-[10px] font-mono font-bold text-neon-green tracking-wider">
                  OVERHEAD PASS PREDICTOR
                </span>
              </div>
              <button
                onClick={() => setShowPassPredictor(false)}
                className="text-text-secondary hover:text-neon-red transition-colors"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {locationError && (
              <div className="px-3 py-1 text-[9px] font-mono text-neon-yellow bg-neon-yellow/5">
                {locationError}
              </div>
            )}

            <div className="max-h-64 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="w-5 h-5 border-2 border-neon-green/30 border-t-neon-green rounded-full animate-spin" />
                </div>
              ) : overheadPasses.length === 0 ? (
                <div className="px-3 py-6 text-center text-[10px] font-mono text-text-secondary">
                  No passes predicted in the next 48 hours
                </div>
              ) : (
                overheadPasses.map((pass, i) => (
                  <div
                    key={`${pass.norad_id}-${i}`}
                    className="px-3 py-2 border-b border-border-glass/30 last:border-0 hover:bg-neon-green/5 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-mono text-neon-green">
                        {pass.satellite}
                      </span>
                      <CountdownBadge minutes={pass.minutes_from_now} />
                    </div>
                    <div className="flex gap-3 mt-1 text-[9px] font-mono text-text-secondary">
                      <span>EL: {pass.elevation}°</span>
                      <span>ALT: {pass.altitude_km}km</span>
                      <span>DIST: {pass.distance_km}km</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CountdownBadge({ minutes }: { minutes: number }) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const label = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

  return (
    <span className="text-[9px] font-mono bg-neon-green/10 text-neon-green px-1.5 py-0.5 rounded border border-neon-green/20">
      T-{label}
    </span>
  );
}

export { PassPredictor };
