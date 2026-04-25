"""
Pydantic Models — KiranaMitra AI
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class LoanStatus(str, Enum):
    PENDING = "pending"
    ANALYZING = "analyzing"
    APPROVED = "approved"
    REJECTED = "rejected"
    REVIEW = "review"


class RiskLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


# ─── Vision Models ─────────────────────────────────────────────────

class DetectedItem(BaseModel):
    label: str
    confidence: float
    count: int
    estimated_value: float


class VisionAnalysisResult(BaseModel):
    inventory_score: float = Field(..., ge=0, le=100)
    detected_items: List[DetectedItem]
    total_items_detected: int
    estimated_stock_value: float
    shelf_organization_score: float = Field(..., ge=0, le=100)
    cleanliness_score: float = Field(..., ge=0, le=100)
    lighting_score: float = Field(..., ge=0, le=100)
    quality_flags: List[str]
    analysis_summary: str
    processing_time_ms: int


# ─── Geo Models ─────────────────────────────────────────────────────

class GeoAnalysisResult(BaseModel):
    location_score: float = Field(..., ge=0, le=100)
    area_income_level: str  # low / medium / high
    footfall_score: float = Field(..., ge=0, le=100)
    competition_density: int  # nearby kirana count
    competition_score: float = Field(..., ge=0, le=100)
    nearby_banks: int
    area_development_index: float
    lat: float
    lng: float
    formatted_address: str
    pincode: str
    city: str
    state: str
    geo_summary: str


# ─── Onboarding / Agent Models ──────────────────────────────────────

class OnboardingStartRequest(BaseModel):
    owner_name: str
    phone: str
    shop_name: str
    shop_address: str
    loan_amount_requested: float = Field(..., ge=10000, le=1000000)
    language: str = "hi"  # hi = Hindi, en = English


class AgentMessage(BaseModel):
    role: str  # user / assistant
    content: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class OnboardingSession(BaseModel):
    session_id: str
    owner_name: str
    phone: str
    shop_name: str
    shop_address: str
    loan_amount_requested: float
    language: str
    messages: List[AgentMessage] = []
    vision_result: Optional[VisionAnalysisResult] = None
    geo_result: Optional[GeoAnalysisResult] = None
    status: str = "active"
    created_at: datetime = Field(default_factory=datetime.utcnow)


# ─── Credit / Underwriting Models ───────────────────────────────────

class CreditFeatures(BaseModel):
    # Vision features
    inventory_score: float
    shelf_org_score: float
    cleanliness_score: float
    estimated_stock_value: float
    total_items_detected: int

    # Geo features
    location_score: float
    footfall_score: float
    competition_score: float
    area_income_level: str  # encoded 0/1/2

    # Owner/Shop features
    shop_vintage_years: float
    owner_age: int
    daily_revenue_claimed: float
    monthly_revenue_claimed: float
    has_gst: bool
    has_bank_account: bool
    loan_amount_requested: float


class SHAPExplanation(BaseModel):
    feature: str
    value: float
    impact: float
    direction: str  # positive / negative
    description: str


class UnderwritingResult(BaseModel):
    application_id: str
    credit_score: float = Field(..., ge=0, le=100)
    risk_level: RiskLevel
    loan_approved: bool
    approved_amount: float
    interest_rate: float
    emi_12_months: float
    emi_24_months: float
    emi_36_months: float
    shap_explanations: List[SHAPExplanation]
    decision_summary: str
    agent_explanation: str
    processing_time_seconds: float
    timestamp: datetime = Field(default_factory=datetime.utcnow)


# ─── Application Models ──────────────────────────────────────────────

class LoanApplication(BaseModel):
    id: str
    owner_name: str
    phone: str
    shop_name: str
    shop_address: str
    loan_amount_requested: float
    status: LoanStatus
    credit_score: Optional[float] = None
    risk_level: Optional[RiskLevel] = None
    approved_amount: Optional[float] = None
    vision_result: Optional[VisionAnalysisResult] = None
    geo_result: Optional[GeoAnalysisResult] = None
    underwriting_result: Optional[UnderwritingResult] = None
    shop_images: List[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class ApplicationUpdateRequest(BaseModel):
    status: LoanStatus
    admin_notes: Optional[str] = None
