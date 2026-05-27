import asyncio
import json
import os
from contextlib import asynccontextmanager
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware

from app.services.tle_service import TLEService
from app.services.propagator import OrbitalPropagator
from app.services.space_weather import SpaceWeatherService
from app.services.nasa_service import NASAService
from app.services.collision_service import CollisionDetector
from app.routers import satellites, weather, passes, nasa

load_dotenv()

tle_service = TLEService()
propagator = OrbitalPropagator()
weather_service = SpaceWeatherService()
collision_detector = CollisionDetector()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await tle_service.initialize()
    asyncio.create_task(tle_service.periodic_update())
    asyncio.create_task(weather_service.periodic_update())
    yield
    await tle_service.cleanup()


app = FastAPI(
    title="Satellite Command Center API",
    description="Real-time satellite tracking and mission control backend",
    version="1.0.0",
    lifespan=lifespan,
)

cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(satellites.router, prefix="/api/satellites", tags=["satellites"])
app.include_router(weather.router, prefix="/api/weather", tags=["weather"])
app.include_router(passes.router, prefix="/api/passes", tags=["passes"])
app.include_router(nasa.router, prefix="/api/nasa", tags=["nasa"])


class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict[str, Any]):
        data = json.dumps(message)
        for connection in self.active_connections:
            try:
                await connection.send_text(data)
            except Exception:
                pass


manager = ConnectionManager()


@app.websocket("/ws/positions")
async def websocket_positions(
    websocket: WebSocket,
    category: str = Query(default="all"),
    year_filter: int = Query(default=0),
):
    await manager.connect(websocket)
    try:
        while True:
            satellites_data = tle_service.get_cached_tles()
            if year_filter > 0:
                satellites_data = [
                    s for s in satellites_data
                    if s.get("launch_year", 2024) <= year_filter
                ]

            if category != "all":
                satellites_data = _filter_by_category(satellites_data, category)

            positions = propagator.propagate_batch(satellites_data)

            collision_alerts = collision_detector.check_proximities(positions)

            await websocket.send_text(json.dumps({
                "type": "positions",
                "data": positions,
                "count": len(positions),
                "alerts": collision_alerts,
                "timestamp": asyncio.get_event_loop().time(),
            }))

            try:
                msg = await asyncio.wait_for(websocket.receive_text(), timeout=1.0)
                params = json.loads(msg)
                category = params.get("category", category)
                year_filter = params.get("year_filter", year_filter)
            except asyncio.TimeoutError:
                pass

    except WebSocketDisconnect:
        manager.disconnect(websocket)


def _filter_by_category(satellites: list[dict], category: str) -> list[dict]:
    category_map = {
        "starlink": lambda s: "STARLINK" in s.get("name", "").upper(),
        "debris": lambda s: s.get("object_type", "") in ["DEB", "R/B", "DEBRIS"],
        "weather": lambda s: any(
            k in s.get("name", "").upper()
            for k in ["NOAA", "GOES", "METEOSAT", "WEATHER", "DMSP"]
        ),
        "gps": lambda s: any(
            k in s.get("name", "").upper()
            for k in ["GPS", "NAVSTAR", "GALILEO", "GLONASS", "BEIDOU"]
        ),
        "military": lambda s: any(
            k in s.get("name", "").upper()
            for k in ["USA", "NROL", "CLASSIFIED", "LACROSSE", "MISTY"]
        ),
        "science": lambda s: any(
            k in s.get("name", "").upper()
            for k in ["HUBBLE", "TERRA", "AQUA", "LANDSAT", "SENTINEL", "JASON"]
        ),
        "active": lambda s: s.get("object_type", "") not in ["DEB", "R/B", "DEBRIS"],
    }
    filter_fn = category_map.get(category, lambda s: True)
    return [s for s in satellites if filter_fn(s)]


@app.get("/api/health")
async def health():
    return {
        "status": "operational",
        "satellites_cached": len(tle_service.get_cached_tles()),
        "weather_status": weather_service.get_current_status(),
    }


@app.get("/api/loading-status")
async def loading_status():
    return tle_service.get_loading_status()
