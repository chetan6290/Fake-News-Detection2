"""
Pydantic models for MongoDB documents.
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timezone


class PredictionRecord(BaseModel):
    headline: Optional[str] = None
    text: str
    source_url: Optional[str] = None
    label: str  # "FAKE" or "REAL"
    confidence: float
    credibility_score: int
    suspicious_words: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    def to_dict(self) -> dict:
        return self.model_dump()
