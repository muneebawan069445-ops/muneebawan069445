import asyncio
from datetime import datetime, timezone

import httpx


class SpaceWeatherService:
    def __init__(self):
        self._status = {
            "kp_index": 2,
            "solar_flare": "None",
            "geomagnetic_storm": "Quiet",
            "risk_level": "green",
            "risk_label": "Safe",
            "last_updated": datetime.now(timezone.utc).isoformat(),
        }

    async def periodic_update(self):
        while True:
            try:
                await self._fetch_space_weather()
            except Exception:
                pass
            await asyncio.sleep(300)

    async def _fetch_space_weather(self):
        async with httpx.AsyncClient(timeout=15.0) as client:
            try:
                kp_resp = await client.get(
                    "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json"
                )
                if kp_resp.status_code == 200:
                    kp_data = kp_resp.json()
                    if len(kp_data) > 1:
                        latest = kp_data[-1]
                        kp_val = float(latest[1])
                        self._status["kp_index"] = kp_val
            except Exception:
                pass

            try:
                flare_resp = await client.get(
                    "https://services.swpc.noaa.gov/json/goes/primary/xray-flares-latest.json"
                )
                if flare_resp.status_code == 200:
                    flare_data = flare_resp.json()
                    if flare_data:
                        self._status["solar_flare"] = flare_data[0].get(
                            "max_class", "None"
                        )
            except Exception:
                pass

            kp = self._status["kp_index"]
            if kp >= 7:
                self._status["risk_level"] = "red"
                self._status["risk_label"] = "Danger"
                self._status["geomagnetic_storm"] = "Severe Storm"
            elif kp >= 5:
                self._status["risk_level"] = "yellow"
                self._status["risk_label"] = "Caution"
                self._status["geomagnetic_storm"] = "Minor Storm"
            else:
                self._status["risk_level"] = "green"
                self._status["risk_label"] = "Safe"
                self._status["geomagnetic_storm"] = "Quiet"

            self._status["last_updated"] = datetime.now(timezone.utc).isoformat()

    def get_current_status(self) -> dict:
        return self._status
