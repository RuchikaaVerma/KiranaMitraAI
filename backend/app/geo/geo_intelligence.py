"""
Geo Intelligence Module — KiranaMitra AI
Uses Google Maps API for location-based risk scoring
"""

import logging
import math
from typing import Dict, Optional, Tuple
import httpx
from app.core.config import settings

logger = logging.getLogger(__name__)

# Income level classification by city tier
CITY_TIER_MAP = {
    "mumbai": "high", "delhi": "high", "bangalore": "high",
    "hyderabad": "high", "chennai": "high", "kolkata": "high",
    "pune": "high", "ahmedabad": "medium", "surat": "medium",
    "jaipur": "medium", "lucknow": "medium", "kanpur": "medium",
    "nagpur": "medium", "indore": "medium", "bhopal": "medium",
    "patna": "low", "rajkot": "medium", "vadodara": "medium",
}

# Pincode income proxy (simplified)
HIGH_INCOME_PINCODES = {"400001", "110001", "560001", "500001", "600001", "700001"}
MEDIUM_INCOME_PINCODES = {"411001", "302001", "226001", "380001", "395001"}


async def geocode_address(address: str) -> Optional[Dict]:
    """Geocode address using Google Maps API"""
    if not settings.GOOGLE_MAPS_API_KEY or settings.GOOGLE_MAPS_API_KEY == "your-google-maps-api-key":
        # Demo fallback
        return _mock_geocode(address)

    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                "https://maps.googleapis.com/maps/api/geocode/json",
                params={"address": address, "key": settings.GOOGLE_MAPS_API_KEY, "region": "IN"},
                timeout=10
            )
            data = resp.json()
            if data["status"] == "OK" and data["results"]:
                result = data["results"][0]
                location = result["geometry"]["location"]
                return {
                    "lat": location["lat"],
                    "lng": location["lng"],
                    "formatted_address": result["formatted_address"],
                    "place_id": result.get("place_id", ""),
                    "components": _extract_address_components(result["address_components"])
                }
    except Exception as e:
        logger.error(f"Geocoding error: {e}")
    return _mock_geocode(address)


def _mock_geocode(address: str) -> Dict:
    """Mock geocoding for demo/testing"""
    return {
        "lat": 19.0760 + (hash(address) % 100) * 0.001,
        "lng": 72.8777 + (hash(address) % 100) * 0.001,
        "formatted_address": f"{address}, Maharashtra, India",
        "place_id": "ChIJDemo1234",
        "components": {
            "pincode": "400001",
            "city": "Mumbai",
            "state": "Maharashtra",
            "country": "India"
        }
    }


def _extract_address_components(components: list) -> Dict:
    """Extract pincode, city, state from Google Maps address components"""
    data = {"pincode": "", "city": "", "state": "", "country": ""}
    for comp in components:
        types = comp.get("types", [])
        if "postal_code" in types:
            data["pincode"] = comp["long_name"]
        elif "locality" in types:
            data["city"] = comp["long_name"]
        elif "administrative_area_level_1" in types:
            data["state"] = comp["long_name"]
        elif "country" in types:
            data["country"] = comp["long_name"]
    return data


async def get_nearby_places(lat: float, lng: float,
                             place_type: str = "grocery_or_supermarket",
                             radius: int = 500) -> int:
    """Count nearby places of a given type"""
    if not settings.GOOGLE_MAPS_API_KEY or settings.GOOGLE_MAPS_API_KEY == "your-google-maps-api-key":
        return _mock_nearby_count(lat, lng, place_type)

    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                "https://maps.googleapis.com/maps/api/place/nearbysearch/json",
                params={
                    "location": f"{lat},{lng}",
                    "radius": radius,
                    "type": place_type,
                    "key": settings.GOOGLE_MAPS_API_KEY
                },
                timeout=10
            )
            data = resp.json()
            if data["status"] == "OK":
                return len(data.get("results", []))
    except Exception as e:
        logger.error(f"Places API error: {e}")
    return _mock_nearby_count(lat, lng, place_type)


def _mock_nearby_count(lat: float, lng: float, place_type: str) -> int:
    """Mock nearby count for demo"""
    seed = int(abs(lat * 100 + lng * 100)) % 20
    if place_type == "grocery_or_supermarket":
        return seed % 8 + 2  # 2–10 competitors
    elif place_type == "bank":
        return seed % 5 + 1  # 1–5 banks
    elif place_type == "restaurant":
        return seed % 15 + 5  # 5–20 restaurants (footfall proxy)
    return seed % 10


def calculate_area_income_level(pincode: str, city: str) -> str:
    """Determine area income level from pincode and city"""
    if pincode in HIGH_INCOME_PINCODES:
        return "high"
    if pincode in MEDIUM_INCOME_PINCODES:
        return "medium"
    city_lower = city.lower()
    return CITY_TIER_MAP.get(city_lower, "medium")


def calculate_footfall_score(restaurants_nearby: int, banks_nearby: int) -> float:
    """Proxy footfall using nearby restaurants + banks"""
    # High restaurant + bank density ≈ high footfall area
    restaurant_score = min(100, restaurants_nearby * 5)
    bank_score = min(100, banks_nearby * 15)
    return round((restaurant_score * 0.7 + bank_score * 0.3), 1)


def calculate_competition_score(competitor_count: int) -> float:
    """
    Score based on competition density.
    Low competition → higher score (less risk)
    """
    if competitor_count == 0:
        return 90.0  # Monopoly
    if competitor_count <= 2:
        return 80.0  # Low competition
    if competitor_count <= 5:
        return 65.0  # Moderate
    if competitor_count <= 8:
        return 45.0  # High competition
    return 25.0  # Very high competition


def calculate_location_score(income_level: str, footfall_score: float,
                              competition_score: float) -> float:
    """Calculate composite geo location score"""
    income_values = {"high": 100, "medium": 65, "low": 35}
    income_score = income_values.get(income_level, 50)

    total = (income_score * 0.35 + footfall_score * 0.35 + competition_score * 0.30)
    return round(total, 1)


async def analyze_location(address: str) -> Dict:
    """Full geo intelligence analysis pipeline"""
    # Geocode
    geo_data = await geocode_address(address)
    lat = geo_data["lat"]
    lng = geo_data["lng"]
    components = geo_data.get("components", {})

    pincode = components.get("pincode", "")
    city = components.get("city", "Mumbai")
    state = components.get("state", "Maharashtra")

    # Parallel nearby searches
    competitor_count = await get_nearby_places(lat, lng, "grocery_or_supermarket", 500)
    bank_count = await get_nearby_places(lat, lng, "bank", 1000)
    restaurant_count = await get_nearby_places(lat, lng, "restaurant", 300)

    # Scores
    income_level = calculate_area_income_level(pincode, city)
    footfall_score = calculate_footfall_score(restaurant_count, bank_count)
    competition_score = calculate_competition_score(competitor_count)
    location_score = calculate_location_score(income_level, footfall_score, competition_score)

    # Area Development Index (composite)
    income_val = {"high": 1.0, "medium": 0.65, "low": 0.35}.get(income_level, 0.5)
    adi = round((income_val * 0.4 + (bank_count / 10) * 0.3 + (restaurant_count / 20) * 0.3), 2)

    # Summary
    if location_score >= 70:
        geo_summary = f"Prime location in {city}. High footfall and good income area — strong geo profile."
    elif location_score >= 50:
        geo_summary = f"Moderate location in {city}. Acceptable footfall with {competitor_count} nearby competitors."
    else:
        geo_summary = f"Challenging location in {city}. High competition or low-income area — higher geo risk."

    return {
        "location_score": location_score,
        "area_income_level": income_level,
        "footfall_score": footfall_score,
        "competition_density": competitor_count,
        "competition_score": competition_score,
        "nearby_banks": bank_count,
        "area_development_index": adi,
        "lat": lat,
        "lng": lng,
        "formatted_address": geo_data["formatted_address"],
        "pincode": pincode,
        "city": city,
        "state": state,
        "geo_summary": geo_summary
    }
