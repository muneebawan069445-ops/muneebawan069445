from fastapi import APIRouter

from app.services.space_weather import SpaceWeatherService

router = APIRouter()
weather_service = SpaceWeatherService()


@router.get("/")
async def get_space_weather():
    return weather_service.get_current_status()
