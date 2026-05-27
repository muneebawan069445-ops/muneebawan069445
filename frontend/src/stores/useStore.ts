import { create } from "zustand";
import type {
  SatellitePosition,
  CollisionAlert,
  SpaceWeather,
  LoadingStatus,
  CategoryFilter,
  OverheadPass,
} from "@/types/satellite";

interface AppState {
  isLoaded: boolean;
  setIsLoaded: (v: boolean) => void;

  loadingStatus: LoadingStatus;
  setLoadingStatus: (s: LoadingStatus) => void;

  satellites: SatellitePosition[];
  setSatellites: (s: SatellitePosition[]) => void;

  selectedSatellite: SatellitePosition | null;
  setSelectedSatellite: (s: SatellitePosition | null) => void;

  categoryFilter: CategoryFilter;
  setCategoryFilter: (c: CategoryFilter) => void;

  searchQuery: string;
  setSearchQuery: (q: string) => void;

  yearFilter: number;
  setYearFilter: (y: number) => void;

  collisionAlerts: CollisionAlert[];
  setCollisionAlerts: (a: CollisionAlert[]) => void;

  spaceWeather: SpaceWeather;
  setSpaceWeather: (w: SpaceWeather) => void;

  overheadPasses: OverheadPass[];
  setOverheadPasses: (p: OverheadPass[]) => void;

  isMuted: boolean;
  toggleMute: () => void;

  showSidebar: boolean;
  setShowSidebar: (v: boolean) => void;

  isPovMode: boolean;
  setIsPovMode: (v: boolean) => void;

  showPassPredictor: boolean;
  setShowPassPredictor: (v: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  isLoaded: false,
  setIsLoaded: (v) => set({ isLoaded: v }),

  loadingStatus: {
    stage: "idle",
    progress: 0,
    message: "Initializing...",
    stages: [],
  },
  setLoadingStatus: (s) => set({ loadingStatus: s }),

  satellites: [],
  setSatellites: (s) => set({ satellites: s }),

  selectedSatellite: null,
  setSelectedSatellite: (s) => set({ selectedSatellite: s }),

  categoryFilter: "all",
  setCategoryFilter: (c) => set({ categoryFilter: c }),

  searchQuery: "",
  setSearchQuery: (q) => set({ searchQuery: q }),

  yearFilter: 0,
  setYearFilter: (y) => set({ yearFilter: y }),

  collisionAlerts: [],
  setCollisionAlerts: (a) => set({ collisionAlerts: a }),

  spaceWeather: {
    kp_index: 0,
    solar_flare: "None",
    geomagnetic_storm: "Quiet",
    risk_level: "green",
    risk_label: "Safe",
    last_updated: "",
  },
  setSpaceWeather: (w) => set({ spaceWeather: w }),

  overheadPasses: [],
  setOverheadPasses: (p) => set({ overheadPasses: p }),

  isMuted: true,
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

  showSidebar: true,
  setShowSidebar: (v) => set({ showSidebar: v }),

  isPovMode: false,
  setIsPovMode: (v) => set({ isPovMode: v }),

  showPassPredictor: false,
  setShowPassPredictor: (v) => set({ showPassPredictor: v }),
}));
