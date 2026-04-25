"""
KiranaMitra AI — FastAPI Main Application
Agentic AI Video Onboarding + Remote Cash Flow Underwriting for Kirana Stores
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import uvicorn
import logging
import os

from app.routers import auth, onboarding, vision, geo, underwriting, applications
from app.core.config import settings
from app.core.database import init_db

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    logger.info("🚀 KiranaMitra AI Backend starting up...")
    await init_db()
    logger.info("✅ Database initialized")
    yield
    logger.info("🛑 KiranaMitra AI Backend shutting down...")


# Create FastAPI app
app = FastAPI(
    title="KiranaMitra AI API",
    description="""
    ## KiranaMitra AI — Agentic Credit Underwriting for Kirana Stores
    
    **Powered by:** OpenCV + YOLOv8 + LangGraph + LightGBM + Geo Intelligence
    
    ### Core Endpoints:
    - `/onboarding` — AI Agent video onboarding flow
    - `/vision` — OpenCV + YOLOv8 inventory analysis
    - `/geo` — Google Maps geo intelligence
    - `/underwrite` — LightGBM credit scoring
    - `/applications` — Application management (Admin)
    """,
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)

# Mount static files for uploaded images
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Include routers
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(onboarding.router, prefix="/onboarding", tags=["AI Onboarding"])
app.include_router(vision.router, prefix="/vision", tags=["Computer Vision"])
app.include_router(geo.router, prefix="/geo", tags=["Geo Intelligence"])
app.include_router(underwriting.router, prefix="/underwrite", tags=["Credit Underwriting"])
app.include_router(applications.router, prefix="/applications", tags=["Applications"])


@app.get("/", tags=["Health"])
async def root():
    return {
        "status": "✅ KiranaMitra AI is running",
        "version": "1.0.0",
        "tagline": "Agentic AI Credit Underwriting for Kirana Stores",
        "powered_by": ["LangGraph", "OpenCV", "YOLOv8", "LightGBM", "Google Maps"]
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": "kirana-mitra-ai",
        "environment": settings.APP_ENV
    }


if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=settings.APP_PORT,
        reload=True,
        log_level="info"
    )
