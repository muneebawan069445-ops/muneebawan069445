"use client";

import { useStore } from "@/stores/useStore";

export default function SpaceWeatherWidget() {
  const { spaceWeather } = useStore();

  const riskColors = {
    green: "bg-neon-green text-neon-green",
    yellow: "bg-neon-yellow text-neon-yellow",
    red: "bg-neon-red text-neon-red",
  };

  const riskBg = {
    green: "bg-neon-green/10 border-neon-green/20",
    yellow: "bg-neon-yellow/10 border-neon-yellow/20",
    red: "bg-neon-red/10 border-neon-red/20",
  };

  const colorClass = riskColors[spaceWeather.risk_level] || riskColors.green;
  const bgClass = riskBg[spaceWeather.risk_level] || riskBg.green;

  return (
    <div className="flex items-center gap-2">
      <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded border ${bgClass}`}>
        <div className={`w-1.5 h-1.5 rounded-full ${colorClass.split(" ")[0]} animate-pulse`} />
        <span className={`text-[10px] font-mono ${colorClass.split(" ")[1]}`}>
          {spaceWeather.risk_label.toUpperCase()}
        </span>
      </div>
      <div className="text-[10px] font-mono text-text-secondary hidden lg:flex items-center gap-2">
        <span>Kp: <span className="text-text-primary">{spaceWeather.kp_index}</span></span>
        <span>|</span>
        <span>Solar: <span className="text-text-primary">{spaceWeather.solar_flare}</span></span>
      </div>
    </div>
  );
}
