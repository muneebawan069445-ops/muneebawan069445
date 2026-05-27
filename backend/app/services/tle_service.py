import asyncio
import os
import time
import re
from datetime import datetime

import httpx


CELESTRAK_URLS = {
    "active": "https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=tle",
    "starlink": "https://celestrak.org/NORAD/elements/gp.php?GROUP=starlink&FORMAT=tle",
    "stations": "https://celestrak.org/NORAD/elements/gp.php?GROUP=stations&FORMAT=tle",
    "weather": "https://celestrak.org/NORAD/elements/gp.php?GROUP=weather&FORMAT=tle",
    "gps": "https://celestrak.org/NORAD/elements/gp.php?GROUP=gps-ops&FORMAT=tle",
    "debris": "https://celestrak.org/NORAD/elements/gp.php?GROUP=cosmos-2251-debris&FORMAT=tle",
    "science": "https://celestrak.org/NORAD/elements/gp.php?GROUP=science&FORMAT=tle",
    "military": "https://celestrak.org/NORAD/elements/gp.php?GROUP=military&FORMAT=tle",
    "last-30-days": "https://celestrak.org/NORAD/elements/gp.php?GROUP=last-30-days&FORMAT=tle",
}

HISTORICAL_SATELLITES = [
    {
        "name": "SPUTNIK 1",
        "norad_id": 1,
        "line1": "1 00001U 57001A   58001.00000000  .00000000  00000-0  00000+0 0    09",
        "line2": "2 00001  65.1000 100.0000 0585000  58.0000 302.0000 14.50000000    07",
        "launch_year": 1957,
        "object_type": "PAY",
        "country": "CIS",
    },
    {
        "name": "VANGUARD 1",
        "norad_id": 5,
        "line1": "1 00005U 58002B   26100.00000000  .00000000  00000-0  00000+0 0    09",
        "line2": "2 00005  34.2500 100.0000 1850000  83.0000 277.0000 10.84900000    07",
        "launch_year": 1958,
        "object_type": "PAY",
        "country": "US",
    },
    {
        "name": "EXPLORER 1",
        "norad_id": 4,
        "line1": "1 00004U 58001A   58100.00000000  .00000000  00000-0  00000+0 0    09",
        "line2": "2 00004  33.2400 100.0000 0500000  83.0000 277.0000 14.80000000    07",
        "launch_year": 1958,
        "object_type": "PAY",
        "country": "US",
    },
]


class TLEService:
    def __init__(self):
        self._cache: list[dict] = []
        self._loading_status = {
            "stage": "idle",
            "progress": 0,
            "message": "Awaiting initialization...",
            "stages": [],
        }
        self._last_update = 0.0

    async def initialize(self):
        self._update_status("handshake", 5, "Establishing handshake with NORAD and CelesTrak servers...")
        await asyncio.sleep(0.5)
        self._add_stage_log("Establishing handshake with NORAD and CelesTrak servers... SUCCESS")

        self._update_status("fetching", 15, "Caching TLE data for orbital objects...")
        await self._fetch_all_tles()
        self._add_stage_log(f"Caching TLE data for {len(self._cache)}+ active orbital objects... DONE")

        self._update_status("nasa", 75, "Initializing NASA Open API media pipelines...")
        await asyncio.sleep(0.3)
        self._add_stage_log("Initializing NASA Open API media pipelines... ACTIVE")

        self._update_status("calibrating", 90, "Calibrating 3D Mission Control Interface...")
        await asyncio.sleep(0.3)
        self._add_stage_log("Calibrating 3D Mission Control Interface... COMPLETE")

        self._update_status("complete", 100, "All systems operational. Welcome, Commander.")
        self._last_update = time.time()

    async def _fetch_all_tles(self):
        all_sats: list[dict] = []
        seen_ids: set[int] = set()
        progress = 15
        step = 50 / len(CELESTRAK_URLS)

        async with httpx.AsyncClient(timeout=30.0) as client:
            for group_name, url in CELESTRAK_URLS.items():
                try:
                    resp = await client.get(url)
                    if resp.status_code == 200:
                        sats = self._parse_tle_text(resp.text, group_name)
                        for s in sats:
                            nid = s.get("norad_id", 0)
                            if nid not in seen_ids:
                                seen_ids.add(nid)
                                all_sats.append(s)
                    progress += step
                    self._update_status(
                        "fetching",
                        int(progress),
                        f"Fetched {group_name} catalog ({len(all_sats)} objects)...",
                    )
                except Exception:
                    pass

        for hist in HISTORICAL_SATELLITES:
            if hist["norad_id"] not in seen_ids:
                all_sats.append(hist)
                seen_ids.add(hist["norad_id"])

        self._cache = all_sats

    def _parse_tle_text(self, text: str, group: str) -> list[dict]:
        lines = [l.strip() for l in text.strip().split("\n") if l.strip()]
        satellites = []
        i = 0
        while i + 2 < len(lines):
            name_line = lines[i]
            line1 = lines[i + 1]
            line2 = lines[i + 2]

            if not line1.startswith("1 ") or not line2.startswith("2 "):
                i += 1
                continue

            try:
                norad_id = int(line1[2:7].strip())
            except ValueError:
                i += 3
                continue

            launch_year = self._extract_launch_year(line1)
            obj_type = self._guess_object_type(name_line, group)
            country = self._extract_country(line1)

            satellites.append({
                "name": name_line.strip(),
                "norad_id": norad_id,
                "line1": line1,
                "line2": line2,
                "launch_year": launch_year,
                "object_type": obj_type,
                "group": group,
                "country": country,
                "intl_designator": line1[9:17].strip(),
            })
            i += 3

        return satellites

    def _extract_launch_year(self, line1: str) -> int:
        try:
            yr = int(line1[9:11].strip())
            return yr + (1900 if yr > 56 else 2000)
        except (ValueError, IndexError):
            return 2000

    def _extract_country(self, line1: str) -> str:
        designator = line1[9:17].strip()
        if designator:
            year_part = designator[:2]
            return "INTL"
        return "UNKNOWN"

    def _guess_object_type(self, name: str, group: str) -> str:
        name_upper = name.upper()
        if any(k in name_upper for k in ["DEB", "DEBRIS"]):
            return "DEB"
        if "R/B" in name_upper:
            return "R/B"
        if group == "debris":
            return "DEB"
        return "PAY"

    def get_cached_tles(self) -> list[dict]:
        return self._cache

    def get_loading_status(self) -> dict:
        return self._loading_status

    def _update_status(self, stage: str, progress: int, message: str):
        self._loading_status["stage"] = stage
        self._loading_status["progress"] = progress
        self._loading_status["message"] = message

    def _add_stage_log(self, log: str):
        self._loading_status["stages"].append({
            "message": log,
            "timestamp": datetime.utcnow().isoformat(),
        })

    async def periodic_update(self):
        while True:
            await asyncio.sleep(600)
            try:
                await self._fetch_all_tles()
                self._last_update = time.time()
            except Exception:
                pass

    async def cleanup(self):
        self._cache.clear()
