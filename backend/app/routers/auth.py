"""Auth Router — JWT + Clerk integration"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from datetime import datetime, timedelta
import jwt
from app.core.config import settings

router = APIRouter()


class LoginRequest(BaseModel):
    phone: str
    role: str = "owner"  # owner | admin


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    role: str
    user_id: str


def create_access_token(data: dict) -> str:
    payload = data.copy()
    payload["exp"] = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


@router.post("/login")
async def login(request: LoginRequest):
    """Simple phone-based login for demo"""
    user_id = f"user_{abs(hash(request.phone)) % 100000:05d}"
    token = create_access_token({
        "sub": user_id,
        "phone": request.phone,
        "role": request.role
    })
    return {
        "success": True,
        "access_token": token,
        "token_type": "bearer",
        "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "role": request.role,
        "user_id": user_id
    }


@router.get("/me")
async def get_current_user():
    """Get current user info (demo)"""
    return {
        "success": True,
        "user": {
            "id": "user_demo_001",
            "role": "owner",
            "name": "Demo User"
        }
    }
