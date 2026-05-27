export interface SatellitePosition {
  norad_id: number;
  name: string;
  lat: number;
  lon: number;
  alt: number;
  speed: number;
  object_type: string;
  group: string;
  launch_year: number;
  country: string;
  intl_designator: string;
}

export interface CollisionAlert {
  type: string;
  sat1: { name: string; norad_id: number };
  sat2: { name: string; norad_id: number };
  distance_km: number;
  severity: "critical" | "warning";
}

export interface SpaceWeather {
  kp_index: number;
  solar_flare: string;
  geomagnetic_storm: string;
  risk_level: "green" | "yellow" | "red";
  risk_label: string;
  last_updated: string;
}

export interface LoadingStatus {
  stage: string;
  progress: number;
  message: string;
  stages: { message: string; timestamp: string }[];
}

export interface OverheadPass {
  satellite: string;
  norad_id: number;
  pass_time: string;
  elevation: number;
  distance_km: number;
  altitude_km: number;
  minutes_from_now: number;
}

export interface NASAImage {
  title: string;
  description: string;
  date: string;
  thumbnail: string;
  nasa_id: string;
}

export type CategoryFilter =
  | "all"
  | "active"
  | "starlink"
  | "debris"
  | "weather"
  | "gps"
  | "military"
  | "science";
