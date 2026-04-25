"""Vision API Router — OpenCV + YOLOv8 image analysis"""
from fastapi import APIRouter, File, UploadFile, HTTPException
from typing import List
from app.vision.kirana_vision import vision_engine
import logging

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post("/analyze")
async def analyze_shop_images(files: List[UploadFile] = File(...)):
    """
    Analyze shop images using OpenCV + YOLOv8.
    Upload 1–5 shop photos; returns inventory score, detected items, and quality scores.
    """
    if not files:
        raise HTTPException(status_code=400, detail="No images uploaded")
    if len(files) > 5:
        raise HTTPException(status_code=400, detail="Maximum 5 images allowed")

    images_bytes = []
    for file in files:
        if not file.content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail=f"File {file.filename} is not an image")
        content = await file.read()
        images_bytes.append(content)

    try:
        if len(images_bytes) == 1:
            result = vision_engine.analyze_image(images_bytes[0])
        else:
            result = vision_engine.analyze_multiple_images(images_bytes)
        return {"success": True, "data": result}
    except Exception as e:
        logger.error(f"Vision analysis error: {e}")
        raise HTTPException(status_code=500, detail=f"Vision analysis failed: {str(e)}")


@router.post("/analyze/single")
async def analyze_single_image(file: UploadFile = File(...)):
    """Analyze a single shop image"""
    content = await file.read()
    try:
        result = vision_engine.analyze_image(content)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/demo")
async def get_demo_vision_result():
    """Return a demo vision analysis result (for testing without images)"""
    return {
        "success": True,
        "data": {
            "inventory_score": 78.5,
            "detected_items": [
                {"label": "rice", "confidence": 0.87, "count": 42, "estimated_value": 52500.0},
                {"label": "dal", "confidence": 0.82, "count": 28, "estimated_value": 2800.0},
                {"label": "oil", "confidence": 0.91, "count": 15, "estimated_value": 2325.0},
                {"label": "biscuit", "confidence": 0.79, "count": 36, "estimated_value": 720.0},
                {"label": "tea", "confidence": 0.84, "count": 22, "estimated_value": 2200.0},
                {"label": "spices", "confidence": 0.76, "count": 30, "estimated_value": 900.0},
                {"label": "cold_drink", "confidence": 0.88, "count": 48, "estimated_value": 1200.0},
            ],
            "total_items_detected": 221,
            "estimated_stock_value": 62645.0,
            "shelf_organization_score": 72.3,
            "cleanliness_score": 68.7,
            "lighting_score": 81.2,
            "quality_flags": ["Excellent stock levels", "High-value inventory"],
            "analysis_summary": "Detected 221 items across 7 categories. Estimated stock value: ₹62,645. Strong inventory profile — good loan candidate.",
            "processing_time_ms": 847
        }
    }
