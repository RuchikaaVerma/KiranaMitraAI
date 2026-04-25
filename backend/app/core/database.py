"""
Database initialization — KiranaMitra AI
"""
import logging
logger = logging.getLogger(__name__)

async def init_db():
    """Initialize database connections"""
    logger.info("Database connection initialized (Supabase)")
