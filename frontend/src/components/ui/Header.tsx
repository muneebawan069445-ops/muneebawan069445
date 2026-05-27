"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/stores/useStore";
import { motion } from "framer-motion";
import SpaceWeatherWidget from "@/components/widgets/SpaceWeatherWidget";

export default function Header() {
  const { isMuted, toggleMute, satellites } = useStore();

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50 h-12 glass-panel-strong flex items-center justify-between px-4"
      initial={{ y: -48 }}
      animate={{ y: 0 }}
      transition={{ delay: 0.3, duration: 0.5, ease: "easeOut" }}
    >
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
          <h1 className="text-sm font-bold tracking-[0.2em] text-cyan glow-text-cyan font-mono">
            SATCOM COMMAND
          </h1>
        </div>
        <div className="h-4 w-px bg-border-glass" />
        <span className="text-[10px] font-mono text-text-secondary">
          TRACKING{" "}
          <span className="text-cyan">{satellites.length.toLocaleString()}</span>{" "}
          OBJECTS
        </span>
      </div>

      <div className="flex items-center gap-3">
        <SpaceWeatherWidget />
        <div className="h-4 w-px bg-border-glass" />
        <button
          onClick={toggleMute}
          className="flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-mono text-text-secondary hover:text-cyan transition-colors border border-transparent hover:border-border-glass"
          title={isMuted ? "Unmute sounds" : "Mute sounds"}
        >
          {isMuted ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
          )}
          <span>{isMuted ? "MUTED" : "AUDIO"}</span>
        </button>
        <div className="text-[10px] font-mono text-text-secondary">
          <LiveClock />
        </div>
      </div>
    </motion.header>
  );
}

function LiveClock() {
  const [time, setTime] = useState("--:--:-- UTC");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toISOString().slice(11, 19) + " UTC");
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return <span className="text-cyan tabular-nums">{time}</span>;
}
