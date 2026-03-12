from fastapi import APIRouter
from database.connection import get_database
import logging

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/health")
async def health_check():
    """System health check."""
    status = {"api": "healthy", "model": "unknown", "database": "unknown"}

    # Check DB
    try:
        db = await get_database()
        await db.command("ping")
        status["database"] = "healthy"
    except Exception:
        status["database"] = "unhealthy"

    # Check model
    try:
        from services.predictor import NewsPredictor
        predictor = NewsPredictor()
        if predictor.model is not None:
            status["model"] = "healthy"
        else:
            status["model"] = "demo_mode"
    except Exception:
        status["model"] = "unhealthy"

    overall = "healthy" if all(v in ("healthy", "demo_mode") for v in status.values()) else "degraded"
    return {"status": overall, "services": status}
