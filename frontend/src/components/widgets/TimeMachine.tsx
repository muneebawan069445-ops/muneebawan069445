"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useStore } from "@/stores/useStore";

const START_YEAR = 1957;
const CURRENT_YEAR = new Date().getFullYear();

const MILESTONES = [
  { year: 1957, label: "Sputnik" },
  { year: 1969, label: "Apollo 11" },
  { year: 1981, label: "Space Shuttle" },
  { year: 1998, label: "ISS" },
  { year: 2019, label: "Starlink" },
];

export default function TimeMachine() {
  const { yearFilter, setYearFilter } = useStore();
  const [isActive, setIsActive] = useState(false);

  const displayYear = yearFilter > 0 ? yearFilter : CURRENT_YEAR;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = parseInt(e.target.value);
      if (val >= CURRENT_YEAR) {
        setYearFilter(0);
      } else {
        setYearFilter(val);
      }
    },
    [setYearFilter]
  );

  const handleReset = () => {
    setYearFilter(0);
    setIsActive(false);
  };

  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 z-40"
      initial={{ y: 60 }}
      animate={{ y: 0 }}
      transition={{ delay: 0.5, duration: 0.5 }}
    >
      <div className="glass-panel-strong border-t border-border-glass px-4 py-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsActive(!isActive)}
            className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-mono transition-all ${
              isActive || yearFilter > 0
                ? "bg-cyan/10 border border-cyan/30 text-cyan"
                : "border border-border-glass text-text-secondary hover:text-text-primary"
            }`}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            TIME MACHINE
          </button>

          <div className="flex-1 flex items-center gap-2">
            <span className="text-[10px] font-mono text-text-secondary w-10">
              {START_YEAR}
            </span>
            <div className="flex-1 relative">
              <input
                type="range"
                min={START_YEAR}
                max={CURRENT_YEAR}
                value={displayYear}
                onChange={handleChange}
                className="w-full h-1 bg-bg-secondary rounded-full appearance-none cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
                  [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan
                  [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(0,240,255,0.5)]
                  [&::-webkit-slider-thumb]:cursor-pointer"
              />
              <div className="absolute top-3 left-0 right-0 flex justify-between pointer-events-none">
                {MILESTONES.map((m) => {
                  const pct =
                    ((m.year - START_YEAR) / (CURRENT_YEAR - START_YEAR)) * 100;
                  return (
                    <div
                      key={m.year}
                      className="absolute flex flex-col items-center"
                      style={{ left: `${pct}%`, transform: "translateX(-50%)" }}
                    >
                      <div className="w-px h-2 bg-border-glass" />
                      <span className="text-[8px] font-mono text-text-secondary mt-0.5 whitespace-nowrap">
                        {m.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            <span className="text-[10px] font-mono text-text-secondary w-10 text-right">
              {CURRENT_YEAR}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-mono font-bold text-cyan glow-text-cyan tabular-nums">
              {displayYear}
            </span>
            {yearFilter > 0 && (
              <button
                onClick={handleReset}
                className="text-[10px] font-mono text-neon-red hover:text-neon-red/80 px-1.5 py-0.5 border border-neon-red/20 rounded transition-colors"
              >
                RESET
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
