import math


UNSAFE_THRESHOLD_KM = 10.0
EARTH_RADIUS_KM = 6371.0


class CollisionDetector:
    def check_proximities(self, positions: list[dict]) -> list[dict]:
        alerts = []
        leo_sats = [
            p for p in positions
            if p.get("alt", 0) < 2000 and p.get("object_type") != "DEB"
        ]

        if len(leo_sats) > 500:
            leo_sats = leo_sats[:500]

        for i in range(len(leo_sats)):
            for j in range(i + 1, len(leo_sats)):
                dist = self._distance_km(leo_sats[i], leo_sats[j])
                if dist < UNSAFE_THRESHOLD_KM:
                    alerts.append({
                        "type": "conjunction_warning",
                        "sat1": {
                            "name": leo_sats[i]["name"],
                            "norad_id": leo_sats[i]["norad_id"],
                        },
                        "sat2": {
                            "name": leo_sats[j]["name"],
                            "norad_id": leo_sats[j]["norad_id"],
                        },
                        "distance_km": round(dist, 3),
                        "severity": "critical" if dist < 1.0 else "warning",
                    })

        return alerts[:10]

    def _distance_km(self, p1: dict, p2: dict) -> float:
        lat1 = math.radians(p1["lat"])
        lon1 = math.radians(p1["lon"])
        lat2 = math.radians(p2["lat"])
        lon2 = math.radians(p2["lon"])

        r1 = EARTH_RADIUS_KM + p1["alt"]
        r2 = EARTH_RADIUS_KM + p2["alt"]

        x1 = r1 * math.cos(lat1) * math.cos(lon1)
        y1 = r1 * math.cos(lat1) * math.sin(lon1)
        z1 = r1 * math.sin(lat1)

        x2 = r2 * math.cos(lat2) * math.cos(lon2)
        y2 = r2 * math.cos(lat2) * math.sin(lon2)
        z2 = r2 * math.sin(lat2)

        return math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2 + (z2 - z1) ** 2)
