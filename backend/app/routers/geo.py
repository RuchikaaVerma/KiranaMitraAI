"""Geo Intelligence API Router"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.geo.geo_intelligence import analyze_location
import logging

router = APIRouter()
logger = logging.getLogger(__name__)


class GeoRequest(BaseModel):
    address: str


@router.post("/analyze")
async def get_geo_intelligence(request: GeoRequest):
    """
    Analyze a shop address using Google Maps API for:
    - Area income level
    - Footfall score
    - Competition density (nearby kirana stores)
    - Location score (0–100)
    """
    if not request.address or len(request.address) < 5:
        raise HTTPException(status_code=400, detail="Valid address required")
    try:
        result = await analyze_location(request.address)
        return {"success": True, "data": result}
    except Exception as e:
        logger.error(f"Geo analysis error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/demo")
async def get_demo_geo_result():
    """Demo geo analysis result"""
    return {
        "success": True,
        "data": {
            "location_score": 73.5,
            "area_income_level": "medium",
            "footfall_score": 71.0,
            "competition_density": 4,
            "competition_score": 65.0,
            "nearby_banks": 3,
            "area_development_index": 0.72,
            "lat": 19.076,
            "lng": 72.8777,
            "formatted_address": "Dharavi, Mumbai, Maharashtra 400017, India",
            "pincode": "400017",
            "city": "Mumbai",
            "state": "Maharashtra",
            "geo_summary": "Prime location in Mumbai. High footfall and good income area — strong geo profile."
        }
    }
