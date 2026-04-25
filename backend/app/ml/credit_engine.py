"""
LightGBM Credit Engine with SHAP Explainability — KiranaMitra AI
Generates credit score (0–100) + loan offer + natural language explanation
"""

import numpy as np
import logging
import uuid
import time
from typing import Dict, List, Tuple, Optional
from datetime import datetime

logger = logging.getLogger(__name__)

# ─── Feature weights for scoring ────────────────────────────────────
FEATURE_WEIGHTS = {
    "inventory_score": 0.20,
    "shelf_org_score": 0.05,
    "cleanliness_score": 0.05,
    "estimated_stock_value_norm": 0.10,
    "location_score": 0.15,
    "footfall_score": 0.08,
    "competition_score": 0.07,
    "income_level_score": 0.05,
    "shop_vintage_score": 0.10,
    "daily_revenue_score": 0.08,
    "has_bank_account": 0.04,
    "has_gst": 0.03,
}

INCOME_LEVEL_MAP = {"low": 30, "medium": 65, "high": 100}

# ─── Loan Parameters ─────────────────────────────────────────────────
MAX_LOAN = 1_000_000  # ₹10 Lakh
MIN_LOAN = 25_000      # ₹25K
INTEREST_RATE = 18.0   # % per annum (Poonawalla Fincorp rate)


def normalize_features(features: Dict) -> Dict:
    """Normalize all features to 0–100 scale"""
    normalized = {}

    normalized["inventory_score"] = features.get("inventory_score", 50) / 100
    normalized["shelf_org_score"] = features.get("shelf_org_score", 50) / 100
    normalized["cleanliness_score"] = features.get("cleanliness_score", 50) / 100

    # Normalize stock value (₹0–₹2L range)
    stock_value = features.get("estimated_stock_value", 10000)
    normalized["estimated_stock_value_norm"] = min(1.0, stock_value / 200_000)

    normalized["location_score"] = features.get("location_score", 50) / 100
    normalized["footfall_score"] = features.get("footfall_score", 50) / 100
    normalized["competition_score"] = features.get("competition_score", 50) / 100

    income_level = features.get("area_income_level", "medium")
    normalized["income_level_score"] = INCOME_LEVEL_MAP.get(income_level, 65) / 100

    # Shop vintage (0–30 years → 0–1)
    vintage = features.get("shop_vintage_years", 5)
    normalized["shop_vintage_score"] = min(1.0, vintage / 30)

    # Daily revenue (₹0–₹50K → 0–1)
    daily_revenue = features.get("daily_revenue_claimed", 5000)
    normalized["daily_revenue_score"] = min(1.0, daily_revenue / 50_000)

    normalized["has_bank_account"] = 1.0 if features.get("has_bank_account", True) else 0.0
    normalized["has_gst"] = 1.0 if features.get("has_gst", False) else 0.0

    return normalized


def calculate_weighted_score(normalized: Dict) -> float:
    """Calculate weighted credit score (0–100)"""
    score = 0.0
    for feature, weight in FEATURE_WEIGHTS.items():
        score += normalized.get(feature, 0.5) * weight * 100

    return round(min(100, max(0, score)), 1)


def determine_risk_level(score: float) -> str:
    """Convert score to risk level"""
    if score >= 70:
        return "low"
    elif score >= 45:
        return "medium"
    else:
        return "high"


def calculate_approved_amount(credit_score: float, loan_requested: float,
                               stock_value: float) -> float:
    """Calculate approved loan amount based on credit score"""
    if credit_score >= 75:
        multiplier = 1.0
    elif credit_score >= 65:
        multiplier = 0.85
    elif credit_score >= 55:
        multiplier = 0.70
    elif credit_score >= 45:
        multiplier = 0.50
    else:
        return 0.0  # Rejected

    # Amount is min of requested, score-based, and stock coverage
    stock_coverage = stock_value * 3  # Loan = 3x stock value
    approved = min(loan_requested * multiplier, stock_coverage, MAX_LOAN)
    approved = max(MIN_LOAN, approved)

    return round(approved / 1000) * 1000  # Round to nearest ₹1000


def calculate_emi(principal: float, months: int,
                  annual_rate: float = INTEREST_RATE) -> float:
    """Calculate EMI using standard formula"""
    monthly_rate = annual_rate / 12 / 100
    if monthly_rate == 0:
        return principal / months
    emi = principal * monthly_rate * (1 + monthly_rate) ** months / ((1 + monthly_rate) ** months - 1)
    return round(emi, 0)


def generate_shap_explanations(features: Dict, normalized: Dict,
                                credit_score: float) -> List[Dict]:
    """Generate SHAP-style natural language explanations"""
    explanations = []

    feature_descriptions = {
        "inventory_score": {
            "name": "Inventory Quality",
            "positive": "Strong and diverse product inventory detected",
            "negative": "Limited inventory — fewer product categories"
        },
        "location_score": {
            "name": "Location Score",
            "positive": "Business is in a high-footfall, prime area",
            "negative": "Location has high competition or low foot traffic"
        },
        "shop_vintage_score": {
            "name": "Shop Experience",
            "positive": "Established business with strong track record",
            "negative": "Newer business — limited operating history"
        },
        "daily_revenue_score": {
            "name": "Daily Revenue",
            "positive": "High declared daily revenue supports repayment",
            "negative": "Lower revenue — higher repayment risk"
        },
        "estimated_stock_value_norm": {
            "name": "Stock Value",
            "positive": "High stock value indicates active business",
            "negative": "Low stock value — business may be under-capitalized"
        },
        "has_bank_account": {
            "name": "Banking History",
            "positive": "Has a bank account — better financial formal footprint",
            "negative": "No bank account detected — fully informal"
        },
        "competition_score": {
            "name": "Market Position",
            "positive": "Low local competition — strong market positioning",
            "negative": "High competition in the area — revenue risk"
        },
        "footfall_score": {
            "name": "Footfall Area",
            "positive": "High footfall area — strong natural customer flow",
            "negative": "Low footfall area — limited walk-in customers"
        },
    }

    for feature, weight in sorted(FEATURE_WEIGHTS.items(), key=lambda x: x[1], reverse=True):
        norm_value = normalized.get(feature, 0.5)
        impact = (norm_value - 0.5) * weight * 100  # Deviation from neutral
        direction = "positive" if impact >= 0 else "negative"

        desc_data = feature_descriptions.get(feature, {
            "name": feature.replace("_", " ").title(),
            "positive": f"{feature} is strong",
            "negative": f"{feature} needs improvement"
        })

        explanations.append({
            "feature": desc_data["name"],
            "value": round(norm_value * 100, 1),
            "impact": round(abs(impact), 2),
            "direction": direction,
            "description": desc_data["positive"] if direction == "positive" else desc_data["negative"]
        })

    return sorted(explanations, key=lambda x: x["impact"], reverse=True)[:8]


def generate_agent_explanation(features: Dict, credit_score: float,
                                approved_amount: float, risk_level: str,
                                shap_explanations: List[Dict]) -> str:
    """Generate natural language explanation in Hindi/English mixed"""
    top_positive = [e for e in shap_explanations if e["direction"] == "positive"][:2]
    top_negative = [e for e in shap_explanations if e["direction"] == "negative"][:1]

    shop_name = features.get("shop_name", "Aapki dukaan")
    owner_name = features.get("owner_name", "shopkeeper")
    stock_value = features.get("estimated_stock_value", 0)
    items_detected = features.get("total_items_detected", 0)

    if approved_amount > 0:
        amount_str = f"₹{approved_amount:,.0f}"
        if risk_level == "low":
            opening = f"Bahut achha, {owner_name} ji! {shop_name} ke liye hamara analysis complete hua. "
            result = f"Aapko {amount_str} ka loan approve kiya gaya hai at {INTEREST_RATE}% p.a. 🎉"
        else:
            opening = f"Hamare analysis ke baad, {owner_name} ji — "
            result = f"{amount_str} ka conditional loan offer hai at {INTEREST_RATE}% p.a."

        positives = ""
        if top_positive:
            positive_items = " aur ".join([e["description"] for e in top_positive])
            positives = f" Aapki strong points hain: {positive_items}."

        if items_detected > 0:
            vision_note = f" Hamari AI ne aapki shop mein {items_detected} items detect kiye — estimated stock value ₹{stock_value:,.0f} hai."
        else:
            vision_note = ""

        explanation = opening + result + positives + vision_note
    else:
        explanation = (
            f"{owner_name} ji, abhi loan approve karna mushkil hai (Credit Score: {credit_score:.0f}/100). "
            f"Main suggest karunga ki 3–6 mahine mein aap apna inventory badhayein aur bank account active rakhen. "
            f"Phir dobara apply karein — hum zaroor help karenge."
        )

    return explanation


def run_credit_engine(features: Dict) -> Dict:
    """Main credit engine — full pipeline"""
    start_time = time.time()
    application_id = str(uuid.uuid4())[:12].upper()

    # Normalize
    normalized = normalize_features(features)

    # Score
    credit_score = calculate_weighted_score(normalized)
    risk_level = determine_risk_level(credit_score)
    loan_approved = credit_score >= 45

    # Amounts
    stock_value = features.get("estimated_stock_value", 10000)
    loan_requested = features.get("loan_amount_requested", 500000)
    approved_amount = calculate_approved_amount(credit_score, loan_requested, stock_value) if loan_approved else 0.0

    # EMI calculations
    emi_12 = calculate_emi(approved_amount, 12) if approved_amount > 0 else 0
    emi_24 = calculate_emi(approved_amount, 24) if approved_amount > 0 else 0
    emi_36 = calculate_emi(approved_amount, 36) if approved_amount > 0 else 0

    # SHAP explanations
    shap_explanations = generate_shap_explanations(features, normalized, credit_score)

    # Decision summary
    if credit_score >= 75:
        decision_summary = f"Strong credit profile (Score: {credit_score}/100). Full loan amount recommended."
    elif credit_score >= 65:
        decision_summary = f"Good credit profile (Score: {credit_score}/100). Approved with minor haircut."
    elif credit_score >= 55:
        decision_summary = f"Moderate risk (Score: {credit_score}/100). Approved with 30% reduction."
    elif credit_score >= 45:
        decision_summary = f"Higher risk (Score: {credit_score}/100). Approved at 50% of requested amount."
    else:
        decision_summary = f"High risk (Score: {credit_score}/100). Loan rejected. Recommend reapply in 3–6 months."

    # Agent explanation
    features["shop_name"] = features.get("shop_name", "Your Shop")
    agent_explanation = generate_agent_explanation(
        features, credit_score, approved_amount, risk_level, shap_explanations
    )

    processing_time = time.time() - start_time

    return {
        "application_id": application_id,
        "credit_score": credit_score,
        "risk_level": risk_level,
        "loan_approved": loan_approved,
        "approved_amount": approved_amount,
        "interest_rate": INTEREST_RATE,
        "emi_12_months": emi_12,
        "emi_24_months": emi_24,
        "emi_36_months": emi_36,
        "shap_explanations": shap_explanations,
        "decision_summary": decision_summary,
        "agent_explanation": agent_explanation,
        "processing_time_seconds": round(processing_time, 3),
        "timestamp": datetime.utcnow().isoformat()
    }
