import math
from datetime import datetime, timezone

from sgp4.api import Satrec, WGS72
from sgp4.api import jday


EARTH_RADIUS_KM = 6371.0


class OrbitalPropagator:
    def propagate_batch(self, satellites: list[dict]) -> list[dict]:
        now = datetime.now(timezone.utc)
        jd, fr = jday(
            now.year, now.month, now.day,
            now.hour, now.minute, now.second + now.microsecond / 1e6,
        )

        results = []
        for sat in satellites:
            try:
                pos = self._propagate_single(sat, jd, fr)
                if pos:
                    results.append(pos)
            except Exception:
                pass

        return results

    def _propagate_single(
        self, sat: dict, jd: float, fr: float
    ) -> dict | None:
        line1 = sat.get("line1", "")
        line2 = sat.get("line2", "")
        if not line1 or not line2:
            return None

        try:
            satrec = Satrec.twoline2rv(line1, line2, WGS72)
        except Exception:
            return None

        e, r, v = satrec.sgp4(jd, fr)
        if e != 0 or r is None:
            return None

        x, y, z = r
        vx, vy, vz = v

        lat, lon, alt = self._eci_to_geodetic(x, y, z, jd, fr)

        speed = math.sqrt(vx ** 2 + vy ** 2 + vz ** 2)

        return {
            "norad_id": sat.get("norad_id", 0),
            "name": sat.get("name", "UNKNOWN"),
            "lat": round(lat, 4),
            "lon": round(lon, 4),
            "alt": round(alt, 2),
            "speed": round(speed, 3),
            "object_type": sat.get("object_type", "PAY"),
            "group": sat.get("group", ""),
            "launch_year": sat.get("launch_year", 2000),
            "country": sat.get("country", "UNKNOWN"),
            "intl_designator": sat.get("intl_designator", ""),
        }

    def _eci_to_geodetic(
        self, x: float, y: float, z: float, jd: float, fr: float
    ) -> tuple[float, float, float]:
        gmst = self._greenwich_sidereal_time(jd, fr)

        lon = math.atan2(y, x) - gmst
        lon = math.degrees(lon)
        lon = ((lon + 180) % 360) - 180

        r_xy = math.sqrt(x ** 2 + y ** 2)
        lat = math.degrees(math.atan2(z, r_xy))

        alt = math.sqrt(x ** 2 + y ** 2 + z ** 2) - EARTH_RADIUS_KM

        return lat, lon, alt

    def _greenwich_sidereal_time(self, jd: float, fr: float) -> float:
        t_ut1 = (jd + fr - 2451545.0) / 36525.0
        gmst_sec = (
            67310.54841
            + (876600 * 3600 + 8640184.812866) * t_ut1
            + 0.093104 * t_ut1 ** 2
            - 6.2e-6 * t_ut1 ** 3
        )
        gmst_rad = math.radians((gmst_sec % 86400) / 240.0)
        return gmst_rad


    def propagate_for_time(
        self, sat: dict, target_time: datetime
    ) -> dict | None:
        jd, fr = jday(
            target_time.year, target_time.month, target_time.day,
            target_time.hour, target_time.minute,
            target_time.second + target_time.microsecond / 1e6,
        )
        return self._propagate_single(sat, jd, fr)
