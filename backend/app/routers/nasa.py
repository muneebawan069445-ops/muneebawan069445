from fastapi import APIRouter, Query

from app.services.nasa_service import NASAService

router = APIRouter()
nasa_service = NASAService()


@router.get("/images")
async def search_nasa_images(q: str = Query(..., description="Search query")):
    images = await nasa_service.get_satellite_images(q)
    return {"images": images}


@router.get("/apod")
async def get_apod():
    return await nasa_service.get_apod()
