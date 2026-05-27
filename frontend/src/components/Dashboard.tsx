"use client";

import dynamic from "next/dynamic";
import { useStore } from "@/stores/useStore";
import { usePositionWebSocket } from "@/hooks/useWebSocket";
import { useSpaceWeather } from "@/hooks/useSpaceWeather";
import Header from "@/components/ui/Header";
import Sidebar from "@/components/ui/Sidebar";
import SatelliteDetailPanel from "@/components/panels/SatelliteDetailPanel";
import CollisionAlertWidget from "@/components/widgets/CollisionAlertWidget";
import PassPredictor from "@/components/widgets/PassPredictor";
import TimeMachine from "@/components/widgets/TimeMachine";
import Preloader from "@/components/preloader/Preloader";

const GlobeScene = dynamic(() => import("@/components/globe/GlobeScene"), {
  ssr: false,
});

export default function Dashboard() {
  const { isLoaded } = useStore();

  usePositionWebSocket();
  useSpaceWeather();

  return (
    <div className="h-screen w-screen overflow-hidden bg-bg-primary">
      <Preloader />

      {isLoaded && (
        <>
          <GlobeScene />
          <Header />
          <Sidebar />
          <SatelliteDetailPanel />
          <CollisionAlertWidget />
          <PassPredictor />
          <TimeMachine />
          <StatsOverlay />
        </>
      )}
    </div>
  );
}

function StatsOverlay() {
  const { satellites, categoryFilter } = useStore();
  const activeCount = satellites.filter(
    (s) => s.object_type === "PAY"
  ).length;
  const debrisCount = satellites.filter(
    (s) => s.object_type === "DEB" || s.object_type === "R/B"
  ).length;

  return (
    <div className="fixed bottom-14 left-1/2 -translate-x-1/2 z-30 flex gap-3">
      <div className="glass-panel rounded-lg px-3 py-1.5 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-cyan" />
        <span className="text-[10px] font-mono text-text-secondary">
          ACTIVE: <span className="text-cyan">{activeCount.toLocaleString()}</span>
        </span>
      </div>
      <div className="glass-panel rounded-lg px-3 py-1.5 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-neon-red" />
        <span className="text-[10px] font-mono text-text-secondary">
          DEBRIS: <span className="text-neon-red">{debrisCount.toLocaleString()}</span>
        </span>
      </div>
      <div className="glass-panel rounded-lg px-3 py-1.5 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-neon-green" />
        <span className="text-[10px] font-mono text-text-secondary">
          FILTER: <span className="text-neon-green">{categoryFilter.toUpperCase()}</span>
        </span>
      </div>
    </div>
  );
}
