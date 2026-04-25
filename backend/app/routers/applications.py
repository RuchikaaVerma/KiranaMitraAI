"""Applications CRUD API — Admin Dashboard"""
from fastapi import APIRouter, HTTPException
from typing import List, Optional
from pydantic import BaseModel
import uuid, random
from datetime import datetime, timedelta

router = APIRouter()

# In-memory store for demo (replace with Supabase in production)
DEMO_APPLICATIONS = [
    {
        "id": "APP-001", "owner_name": "Ramesh Gupta", "phone": "+91-9876543210",
        "shop_name": "Gupta General Store", "shop_address": "Dharavi, Mumbai",
        "loan_amount_requested": 750000, "status": "approved",
        "credit_score": 76.2, "risk_level": "low", "approved_amount": 637500,
        "created_at": (datetime.utcnow() - timedelta(hours=2)).isoformat(),
        "inventory_score": 78.5, "location_score": 73.5, "shop_vintage_years": 8,
        "daily_revenue": 8000, "items_detected": 221, "stock_value": 62645
    },
    {
        "id": "APP-002", "owner_name": "Sunita Devi", "phone": "+91-8765432109",
        "shop_name": "Sunita Kirana & Provisions", "shop_address": "Pune Camp Area",
        "loan_amount_requested": 500000, "status": "review",
        "credit_score": 58.4, "risk_level": "medium", "approved_amount": 350000,
        "created_at": (datetime.utcnow() - timedelta(hours=5)).isoformat(),
        "inventory_score": 62.1, "location_score": 55.8, "shop_vintage_years": 4,
        "daily_revenue": 4500, "items_detected": 98, "stock_value": 28000
    },
    {
        "id": "APP-003", "owner_name": "Mohan Lal", "phone": "+91-7654321098",
        "shop_name": "Mohan Ji Kiryana", "shop_address": "Jaipur Old City",
        "loan_amount_requested": 300000, "status": "pending",
        "credit_score": None, "risk_level": None, "approved_amount": None,
        "created_at": (datetime.utcnow() - timedelta(minutes=15)).isoformat(),
        "inventory_score": None, "location_score": None, "shop_vintage_years": 12,
        "daily_revenue": 6000, "items_detected": None, "stock_value": None
    },
    {
        "id": "APP-004", "owner_name": "Priya Sharma", "phone": "+91-6543210987",
        "shop_name": "Priya Super Kirana", "shop_address": "Ahmedabad Maninagar",
        "loan_amount_requested": 1000000, "status": "approved",
        "credit_score": 82.7, "risk_level": "low", "approved_amount": 1000000,
        "created_at": (datetime.utcnow() - timedelta(days=1)).isoformat(),
        "inventory_score": 87.3, "location_score": 81.2, "shop_vintage_years": 15,
        "daily_revenue": 12000, "items_detected": 312, "stock_value": 95000
    },
    {
        "id": "APP-005", "owner_name": "Suresh Nair", "phone": "+91-5432109876",
        "shop_name": "Nair Provisions Store", "shop_address": "Chennai T. Nagar",
        "loan_amount_requested": 400000, "status": "rejected",
        "credit_score": 31.5, "risk_level": "high", "approved_amount": 0,
        "created_at": (datetime.utcnow() - timedelta(days=2)).isoformat(),
        "inventory_score": 28.4, "location_score": 44.2, "shop_vintage_years": 1,
        "daily_revenue": 1500, "items_detected": 22, "stock_value": 8000
    },
]


@router.get("/")
async def list_applications(status: Optional[str] = None, limit: int = 50):
    """List all loan applications (Admin view)"""
    apps = DEMO_APPLICATIONS.copy()
    if status:
        apps = [a for a in apps if a["status"] == status]
    return {
        "success": True,
        "total": len(apps),
        "data": apps[:limit],
        "summary": {
            "total": len(DEMO_APPLICATIONS),
            "approved": sum(1 for a in DEMO_APPLICATIONS if a["status"] == "approved"),
            "pending": sum(1 for a in DEMO_APPLICATIONS if a["status"] == "pending"),
            "review": sum(1 for a in DEMO_APPLICATIONS if a["status"] == "review"),
            "rejected": sum(1 for a in DEMO_APPLICATIONS if a["status"] == "rejected"),
            "total_approved_amount": sum(
                a.get("approved_amount", 0) or 0 for a in DEMO_APPLICATIONS if a["status"] == "approved"
            ),
        }
    }


@router.get("/{app_id}")
async def get_application(app_id: str):
    """Get a specific loan application"""
    app = next((a for a in DEMO_APPLICATIONS if a["id"] == app_id), None)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    return {"success": True, "data": app}


class UpdateStatusRequest(BaseModel):
    status: str
    admin_notes: Optional[str] = None


@router.patch("/{app_id}/status")
async def update_application_status(app_id: str, request: UpdateStatusRequest):
    """Update application status (Approve/Reject)"""
    app = next((a for a in DEMO_APPLICATIONS if a["id"] == app_id), None)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    if request.status not in ["approved", "rejected", "review", "pending"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    app["status"] = request.status
    if request.admin_notes:
        app["admin_notes"] = request.admin_notes
    return {"success": True, "message": f"Application {app_id} status updated to {request.status}"}


@router.get("/stats/dashboard")
async def get_dashboard_stats():
    """Get admin dashboard statistics"""
    total = len(DEMO_APPLICATIONS)
    approved = [a for a in DEMO_APPLICATIONS if a["status"] == "approved"]
    return {
        "success": True,
        "data": {
            "total_applications": total,
            "approved": len(approved),
            "pending": sum(1 for a in DEMO_APPLICATIONS if a["status"] == "pending"),
            "review": sum(1 for a in DEMO_APPLICATIONS if a["status"] == "review"),
            "rejected": sum(1 for a in DEMO_APPLICATIONS if a["status"] == "rejected"),
            "approval_rate": round(len(approved) / total * 100, 1),
            "total_loan_value": sum(a.get("approved_amount", 0) or 0 for a in approved),
            "avg_credit_score": round(
                sum(a["credit_score"] for a in DEMO_APPLICATIONS if a["credit_score"]) /
                max(1, sum(1 for a in DEMO_APPLICATIONS if a["credit_score"])), 1
            ),
            "avg_processing_time_seconds": 67,
        }
    }
