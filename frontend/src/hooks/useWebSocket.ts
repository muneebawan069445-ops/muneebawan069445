"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/stores/useStore";
import type { SatellitePosition, CollisionAlert } from "@/types/satellite";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function usePositionWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const {
    setSatellites,
    setCollisionAlerts,
    categoryFilter,
    yearFilter,
    isLoaded,
    searchQuery,
  } = useStore();

  useEffect(() => {
    if (!isLoaded) return;

    function connect() {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }

      const wsBase = API_BASE.replace("http", "ws");
      const ws = new WebSocket(
        `${wsBase}/ws/positions?category=${categoryFilter}&year_filter=${yearFilter}`
      );

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "positions") {
            const positions = data.data as SatellitePosition[];
            setSatellites(positions);

            if (data.alerts) {
              setCollisionAlerts(data.alerts as CollisionAlert[]);
            }
          }
        } catch {
          // ignore parse errors
        }
      };

      ws.onclose = () => {
        const retryTimer = setTimeout(() => {
          const currentState = useStore.getState();
          if (currentState.isLoaded) connect();
        }, 3000);
        wsRef.current = null;
        void retryTimer;
      };

      wsRef.current = ws;
    }

    connect();

    return () => {
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [isLoaded, categoryFilter, yearFilter, setSatellites, setCollisionAlerts, searchQuery]);
}
