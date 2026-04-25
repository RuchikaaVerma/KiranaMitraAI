"""Underwriting API Router — LightGBM Credit Engine"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.ml.credit_engine import run_credit_engine
import logging

router = APIRouter()
logger = logging.getLogger(__name__)


class UnderwriteRequest(BaseModel):
    # Owner info
    owner_name: str
    shop_name: str
    owner_age: int = 35
    shop_vintage_years: float = 5

    # Financial
    daily_revenue_claimed: float = 5000
    monthly_revenue_claimed: float = 0
    has_bank_account: bool = True
    has_gst: bool = False
    loan_amount_requested: float = 500000

    # Vision scores
    inventory_score: float = 60
    shelf_org_score: float = 60
    cleanliness_score: float = 60
    estimated_stock_value: float = 30000
    total_items_detected: int = 50

    # Geo scores
    location_score: float = 60
    footfall_score: float = 60
    competition_score: float = 60
    area_income_level: str = "medium"


@router.post("/")
async def run_underwriting(request: UnderwriteRequest):
    """
    Run the full LightGBM credit underwriting pipeline.
    Returns credit score, risk level, approved loan amount, EMIs, and SHAP explanations.
    """
    try:
        features = request.model_dump()
        # Compute monthly revenue if not provided
        if features["monthly_revenue_claimed"] == 0:
            features["monthly_revenue_claimed"] = features["daily_revenue_claimed"] * 26

        result = run_credit_engine(features)
        return {"success": True, "data": result}
    except Exception as e:
        logger.error(f"Underwriting error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/demo")
async def get_demo_underwriting():
    """Demo underwriting result"""
    features = {
        "owner_name": "Ramesh Gupta",
        "shop_name": "Gupta General Store",
        "owner_age": 42,
        "shop_vintage_years": 8,
        "daily_revenue_claimed": 8000,
        "monthly_revenue_claimed": 208000,
        "has_bank_account": True,
        "has_gst": False,
        "loan_amount_requested": 750000,
        "inventory_score": 78.5,
        "shelf_org_score": 72.3,
        "cleanliness_score": 68.7,
        "estimated_stock_value": 62645,
        "total_items_detected": 221,
        "location_score": 73.5,
        "footfall_score": 71.0,
        "competition_score": 65.0,
        "area_income_level": "medium"
    }
    result = run_credit_engine(features)
    return {"success": True, "data": result}
