"use client";

import { useEffect } from "react";
import { useStore } from "@/stores/useStore";
import { fetchSpaceWeather } from "@/lib/api";

export function useSpaceWeather() {
  const { setSpaceWeather, isLoaded } = useStore();

  useEffect(() => {
    if (!isLoaded) return;

    const fetch = async () => {
      try {
        const data = await fetchSpaceWeather();
        setSpaceWeather(data);
      } catch {
        // backend not available
      }
    };

    fetch();
    const id = setInterval(fetch, 60000);
    return () => clearInterval(id);
  }, [isLoaded, setSpaceWeather]);
}
