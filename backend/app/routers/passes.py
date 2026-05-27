import math
from datetime import datetime, timezone, timedelta

from fastapi import APIRouter, Query

from app.services.tle_service import TLEService
from app.services.propagator import OrbitalPropagator

router = APIRouter()
tle_service = TLEService()
propagator = OrbitalPropagator()

HIGH_PROFILE_SATS = ["ISS (ZARYA)", "HST", "TIANGONG"]


@router.get("/overhead")
async def predict_overhead_passes(
    lat: float = Query(..., description="Observer latitude"),
    lon: float = Query(..., description="Observer longitude"),
    hours: int = Query(default=48, le=96),
):
    satellites = tle_service.get_cached_tles()
    target_sats = [
        s for s in satellites
        if any(hp in s.get("name", "").upper() for hp in HIGH_PROFILE_SATS)
    ]

    if not target_sats:
        target_sats = satellites[:20]

    passes = []
    now = datetime.now(timezone.utc)

    for sat in target_sats[:10]:
        for minute in range(0, hours * 60, 2):
            t = now + timedelta(minutes=minute)
            pos = propagator.propagate_for_time(sat, t)
            if pos:
                dist = _haversine(lat, lon, pos["lat"], pos["lon"])
                elevation = _calc_elevation(dist, pos["alt"])
                if elevation > 10:
                    passes.append({
                        "satellite": sat["name"],
                        "norad_id": sat["norad_id"],
                        "pass_time": t.isoformat(),
                        "elevation": round(elevation, 1),
                        "distance_km": round(dist, 1),
                        "altitude_km": round(pos["alt"], 1),
                        "minutes_from_now": minute,
                    })

    passes.sort(key=lambda p: p["minutes_from_now"])
    seen = set()
    unique_passes = []
    for p in passes:
        key = (p["norad_id"], p["minutes_from_now"] // 10)
        if key not in seen:
            seen.add(key)
            unique_passes.append(p)

    return {"passes": unique_passes[:20]}


def _haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlon / 2) ** 2
    )
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _calc_elevation(ground_dist: float, altitude: float) -> float:
    if ground_dist <= 0:
        return 90.0
    return math.degrees(math.atan2(altitude, ground_dist))
