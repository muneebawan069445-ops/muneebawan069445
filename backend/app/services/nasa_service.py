import os

import httpx


class NASAService:
    def __init__(self):
        self.api_key = os.getenv("NASA_API_KEY", "DEMO_KEY")
        self.base_url = "https://api.nasa.gov"

    async def get_satellite_images(self, query: str) -> list[dict]:
        async with httpx.AsyncClient(timeout=15.0) as client:
            try:
                resp = await client.get(
                    "https://images-api.nasa.gov/search",
                    params={
                        "q": query,
                        "media_type": "image",
                        "page_size": 10,
                    },
                )
                if resp.status_code == 200:
                    data = resp.json()
                    items = data.get("collection", {}).get("items", [])
                    results = []
                    for item in items[:10]:
                        item_data = item.get("data", [{}])[0]
                        links = item.get("links", [])
                        thumb = links[0].get("href", "") if links else ""
                        results.append({
                            "title": item_data.get("title", ""),
                            "description": item_data.get("description", ""),
                            "date": item_data.get("date_created", ""),
                            "thumbnail": thumb,
                            "nasa_id": item_data.get("nasa_id", ""),
                        })
                    return results
            except Exception:
                pass
        return []

    async def get_apod(self) -> dict:
        async with httpx.AsyncClient(timeout=15.0) as client:
            try:
                resp = await client.get(
                    f"{self.base_url}/planetary/apod",
                    params={"api_key": self.api_key},
                )
                if resp.status_code == 200:
                    return resp.json()
            except Exception:
                pass
        return {}
