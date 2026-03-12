"""
History router - retrieve and manage past predictions
"""
from fastapi import APIRouter, HTTPException, Query
from typing import Optional
import logging

from database.connection import get_database

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/history")
async def get_history(
    page: int = Query(default=1, ge=1, le=100),
    limit: int = Query(default=10, ge=1, le=50),
    label: Optional[str] = Query(default=None, pattern="^(FAKE|REAL)$"),
):
    """Get paginated prediction history."""
    try:
        db = await get_database()
        collection = db["predictions"]

        query = {}
        if label:
            query["label"] = label

        skip = (page - 1) * limit

        cursor = collection.find(query, {"_id": 1, "headline": 1, "label": 1,
                                          "confidence": 1, "credibility_score": 1,
                                          "created_at": 1, "source_url": 1})
        cursor = cursor.sort("created_at", -1).skip(skip).limit(limit)

        records = []
        async for doc in cursor:
            doc["id"] = str(doc.pop("_id"))
            records.append(doc)

        total = await collection.count_documents(query)

        return {
            "records": records,
            "total": total,
            "page": page,
            "pages": (total + limit - 1) // limit,
        }

    except Exception as e:
        logger.error(f"History fetch error: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch history")


@router.get("/history/{record_id}")
async def get_prediction(record_id: str):
    """Get a single prediction by ID."""
    try:
        from bson import ObjectId
        if not ObjectId.is_valid(record_id):
            raise HTTPException(status_code=422, detail="Invalid record ID")

        db = await get_database()
        collection = db["predictions"]
        doc = await collection.find_one({"_id": ObjectId(record_id)})

        if not doc:
            raise HTTPException(status_code=404, detail="Record not found")

        doc["id"] = str(doc.pop("_id"))
        return doc

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Record fetch error: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch record")


@router.delete("/history/{record_id}")
async def delete_prediction(record_id: str):
    """Delete a prediction record."""
    try:
        from bson import ObjectId
        if not ObjectId.is_valid(record_id):
            raise HTTPException(status_code=422, detail="Invalid record ID")

        db = await get_database()
        collection = db["predictions"]
        result = await collection.delete_one({"_id": ObjectId(record_id)})

        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Record not found")

        return {"message": "Record deleted successfully"}

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Delete error: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete record")


@router.get("/stats")
async def get_stats():
    """Get prediction statistics."""
    try:
        db = await get_database()
        collection = db["predictions"]

        total = await collection.count_documents({})
        fake_count = await collection.count_documents({"label": "FAKE"})
        real_count = await collection.count_documents({"label": "REAL"})

        # Average credibility score
        pipeline = [{"$group": {"_id": None, "avg_cred": {"$avg": "$credibility_score"}}}]
        result = await collection.aggregate(pipeline).to_list(1)
        avg_credibility = result[0]["avg_cred"] if result else 0

        return {
            "total_predictions": total,
            "fake_count": fake_count,
            "real_count": real_count,
            "fake_percentage": round((fake_count / total * 100) if total > 0 else 0, 1),
            "avg_credibility_score": round(avg_credibility, 1),
        }

    except Exception as e:
        logger.error(f"Stats error: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch stats")
