"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/stores/useStore";
import { fetchLoadingStatus } from "@/lib/api";

const TERMINAL_LOGS = [
  {
    text: "Establishing handshake with NORAD and Space-Track servers...",
    suffix: "SUCCESS",
    delay: 400,
  },
  {
    text: "Caching TLE data for 8,500+ active orbital objects...",
    suffix: "DONE",
    delay: 1200,
  },
  {
    text: "Initializing NASA Open API media pipelines...",
    suffix: "ACTIVE",
    delay: 800,
  },
  {
    text: "Calibrating 3D Mission Control Interface...",
    suffix: "COMPLETE",
    delay: 600,
  },
  {
    text: "All systems operational. Welcome, Commander.",
    suffix: "",
    delay: 500,
  },
];

export default function Preloader() {
  const { isLoaded, setIsLoaded } = useStore();
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<{ text: string; suffix: string }[]>([]);
  const [currentLogIndex, setCurrentLogIndex] = useState(0);
  const progressRef = useRef(0);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const interval = setInterval(() => {
      progressRef.current = Math.min(progressRef.current + 0.8, 95);
      setProgress(progressRef.current);
    }, 50);

    const runLogs = async () => {
      for (let i = 0; i < TERMINAL_LOGS.length; i++) {
        await new Promise((r) => setTimeout(r, TERMINAL_LOGS[i].delay));
        setLogs((prev) => [
          ...prev,
          { text: TERMINAL_LOGS[i].text, suffix: TERMINAL_LOGS[i].suffix },
        ]);
        setCurrentLogIndex(i + 1);
        setProgress(Math.min(20 + i * 20, 95));
      }
    };

    const tryBackend = async () => {
      let retries = 0;
      while (retries < 30) {
        try {
          const status = await fetchLoadingStatus();
          if (status.stage === "complete") {
            clearInterval(interval);
            setProgress(100);
            await new Promise((r) => setTimeout(r, 800));
            setIsLoaded(true);
            return;
          }
        } catch {
          // backend not ready yet
        }
        retries++;
        await new Promise((r) => setTimeout(r, 1000));
      }
      clearInterval(interval);
      setProgress(100);
      await new Promise((r) => setTimeout(r, 500));
      setIsLoaded(true);
    };

    runLogs();
    tryBackend();

    return () => clearInterval(interval);
  }, [setIsLoaded]);

  return (
    <AnimatePresence>
      {!isLoaded && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-bg-primary"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="scanline absolute inset-0" />

          <div className="relative mb-12">
            <HolographicGlobe />
          </div>

          <motion.h1
            className="text-3xl font-bold tracking-[0.3em] text-cyan mb-2 glow-text-cyan font-mono uppercase"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            MISSION CONTROL
          </motion.h1>
          <motion.p
            className="text-text-secondary text-sm tracking-[0.2em] mb-10 font-mono"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            SATELLITE COMMAND CENTER v1.0
          </motion.p>

          <div className="w-[500px] max-w-[90vw] mb-8">
            <div className="h-1 bg-bg-secondary rounded-full overflow-hidden border border-border-glass">
              <motion.div
                className="h-full bg-gradient-to-r from-cyan-dim to-cyan rounded-full progress-bar-glow"
                style={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs font-mono text-text-secondary">
              <span>LOADING ORBITAL DATA</span>
              <span className="text-cyan">{Math.round(progress)}%</span>
            </div>
          </div>

          <div className="w-[600px] max-w-[90vw] h-[180px] glass-panel rounded-lg p-4 overflow-hidden">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border-glass">
              <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
              <span className="text-xs font-mono text-text-secondary tracking-wider">
                SYSTEM TERMINAL
              </span>
            </div>
            <div className="space-y-1.5 font-mono text-xs">
              {logs.map((log, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-start gap-2"
                >
                  <span className="text-cyan-dim select-none">&gt;</span>
                  <span className="text-text-secondary">{log.text}</span>
                  {log.suffix && (
                    <span
                      className={
                        log.suffix === "SUCCESS" || log.suffix === "DONE"
                          ? "text-neon-green glow-text-green"
                          : log.suffix === "ACTIVE"
                            ? "text-cyan glow-text-cyan"
                            : "text-neon-yellow"
                      }
                    >
                      [{log.suffix}]
                    </span>
                  )}
                </motion.div>
              ))}
              {currentLogIndex < TERMINAL_LOGS.length && (
                <div className="flex items-center gap-2">
                  <span className="text-cyan-dim">&gt;</span>
                  <span className="w-2 h-3 bg-cyan animate-terminal-blink" />
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function HolographicGlobe() {
  return (
    <div className="relative w-32 h-32">
      <div className="absolute inset-0 rounded-full border border-cyan/30 animate-spin" style={{ animationDuration: "8s" }}>
        <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan/40 to-transparent" />
      </div>
      <div className="absolute inset-2 rounded-full border border-cyan/20 animate-spin" style={{ animationDuration: "12s", animationDirection: "reverse" }}>
        <div className="absolute left-1/2 top-0 w-px h-full bg-gradient-to-b from-transparent via-cyan/30 to-transparent" />
      </div>
      <div className="absolute inset-4 rounded-full border border-cyan/40 animate-spin" style={{ animationDuration: "6s" }} />
      <div className="absolute inset-6 rounded-full bg-gradient-to-br from-cyan/10 to-neon-blue/10 border border-cyan/20" />
      <div className="absolute inset-0 rounded-full bg-gradient-to-t from-transparent to-cyan/5" />
      <div className="absolute -inset-4 rounded-full bg-cyan/5 blur-xl animate-pulse-glow" />
    </div>
  );
}
