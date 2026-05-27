"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/stores/useStore";

export default function CollisionAlertWidget() {
  const { collisionAlerts } = useStore();

  if (collisionAlerts.length === 0) return null;

  return (
    <motion.div
      className="fixed bottom-20 right-4 z-40 w-80"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="glass-panel-strong rounded-lg border border-neon-red/30 overflow-hidden">
        <div className="flex items-center gap-2 px-3 py-2 bg-neon-red/10 border-b border-neon-red/20">
          <div className="w-2 h-2 rounded-full bg-neon-red animate-pulse" />
          <span className="text-[10px] font-mono font-bold text-neon-red tracking-wider">
            ORBITAL CONJUNCTION WARNING
          </span>
        </div>
        <div className="max-h-48 overflow-y-auto">
          <AnimatePresence>
            {collisionAlerts.slice(0, 5).map((alert, i) => (
              <motion.div
                key={`${alert.sat1.norad_id}-${alert.sat2.norad_id}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="px-3 py-2 border-b border-border-glass/30 last:border-0"
              >
                <div className="flex justify-between items-start">
                  <div className="text-[10px] font-mono text-text-primary">
                    <span className="text-neon-red">{alert.sat1.name}</span>
                    <span className="text-text-secondary"> / </span>
                    <span className="text-neon-red">{alert.sat2.name}</span>
                  </div>
                  <span className={`text-[9px] font-mono px-1 rounded ${
                    alert.severity === "critical"
                      ? "bg-neon-red/20 text-neon-red"
                      : "bg-neon-yellow/20 text-neon-yellow"
                  }`}>
                    {alert.severity.toUpperCase()}
                  </span>
                </div>
                <div className="text-[9px] font-mono text-text-secondary mt-0.5">
                  Distance: {alert.distance_km.toFixed(3)} km
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
