"""
MongoDB connection using Motor (async driver).
"""
import os
import logging
from motor.motor_asyncio import AsyncIOMotorClient

logger = logging.getLogger(__name__)

_client: AsyncIOMotorClient = None
_db = None


async def connect_db():
    global _client, _db
    mongo_uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    db_name = os.getenv("MONGODB_DB", "fake_news_detector")

    try:
        _client = AsyncIOMotorClient(mongo_uri, serverSelectionTimeoutMS=5000)
        _db = _client[db_name]

        # Test connection
        await _db.command("ping")

        # Create indexes
        await _db["predictions"].create_index("created_at")
        await _db["predictions"].create_index("label")

        logger.info(f"✅ Connected to MongoDB: {db_name}")
    except Exception as e:
        logger.error(f"❌ MongoDB connection failed: {e}")
        _client = None
        _db = None


async def disconnect_db():
    global _client
    if _client:
        _client.close()
        logger.info("MongoDB connection closed")


async def get_database():
    if _db is None:
        raise RuntimeError("Database not connected")
    return _db
