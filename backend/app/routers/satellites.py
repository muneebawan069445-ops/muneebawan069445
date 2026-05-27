from fastapi import APIRouter, Query

from app.services.tle_service import TLEService
from app.services.propagator import OrbitalPropagator

router = APIRouter()
tle_service = TLEService()
propagator = OrbitalPropagator()


@router.get("/")
async def list_satellites(
    search: str = Query(default=""),
    category: str = Query(default="all"),
    limit: int = Query(default=100, le=5000),
    offset: int = Query(default=0),
):
    satellites = tle_service.get_cached_tles()

    if search:
        search_upper = search.upper()
        satellites = [
            s for s in satellites
            if search_upper in s.get("name", "").upper()
            or search_upper in str(s.get("norad_id", ""))
            or search_upper in s.get("intl_designator", "").upper()
            or search_upper in s.get("country", "").upper()
        ]

    if category != "all":
        from app.main import _filter_by_category
        satellites = _filter_by_category(satellites, category)

    total = len(satellites)
    satellites = satellites[offset: offset + limit]

    return {
        "total": total,
        "offset": offset,
        "limit": limit,
        "data": satellites,
    }


@router.get("/{norad_id}")
async def get_satellite(norad_id: int):
    satellites = tle_service.get_cached_tles()
    sat = next((s for s in satellites if s.get("norad_id") == norad_id), None)
    if not sat:
        return {"error": "Satellite not found"}

    position = propagator.propagate_batch([sat])
    return {
        "satellite": sat,
        "position": position[0] if position else None,
    }


@router.get("/{norad_id}/positions")
async def get_satellite_positions(norad_id: int):
    from datetime import datetime, timezone, timedelta

    satellites = tle_service.get_cached_tles()
    sat = next((s for s in satellites if s.get("norad_id") == norad_id), None)
    if not sat:
        return {"error": "Satellite not found"}

    positions = []
    now = datetime.now(timezone.utc)
    for i in range(90):
        t = now + timedelta(minutes=i)
        pos = propagator.propagate_for_time(sat, t)
        if pos:
            pos["timestamp"] = t.isoformat()
            positions.append(pos)

    return {"norad_id": norad_id, "orbit_path": positions}
