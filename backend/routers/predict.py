"""
Prediction router - handles /predict-news and /predict-url endpoints
"""
from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel, validator, HttpUrl
from typing import Optional
import re
import html
import logging

from services.predictor import NewsPredictor
from services.url_scraper import scrape_article
from services.highlight import highlight_suspicious_words
from database.models import PredictionRecord
from database.connection import get_database

logger = logging.getLogger(__name__)
router = APIRouter()

# Singleton predictor (loaded once at startup)
predictor = NewsPredictor()


class NewsInput(BaseModel):
    headline: Optional[str] = None
    text: str
    source_url: Optional[str] = None

    @validator("text")
    def validate_text(cls, v):
        if not v or not v.strip():
            raise ValueError("Text cannot be empty")
        if len(v.strip()) < 10:
            raise ValueError("Text too short (minimum 10 characters)")
        if len(v) > 10000:
            raise ValueError("Text too long (maximum 10,000 characters)")
        # Sanitize: strip HTML tags and escape
        v = re.sub(r"<[^>]+>", "", v)
        v = html.escape(v)
        return v.strip()

    @validator("headline")
    def validate_headline(cls, v):
        if v is None:
            return v
        if len(v) > 500:
            raise ValueError("Headline too long (maximum 500 characters)")
        v = re.sub(r"<[^>]+>", "", v)
        v = html.escape(v)
        return v.strip()


class URLInput(BaseModel):
    url: str

    @validator("url")
    def validate_url(cls, v):
        url_pattern = re.compile(
            r"^https?://"
            r"(?:(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,6}\.?|"
            r"localhost|"
            r"\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})"
            r"(?::\d+)?"
            r"(?:/?|[/?]\S+)$",
            re.IGNORECASE,
        )
        if not url_pattern.match(v):
            raise ValueError("Invalid URL format")
        return v


async def save_prediction_background(db, record: dict):
    """Save prediction to MongoDB in background."""
    try:
        collection = db["predictions"]
        await collection.insert_one(record)
    except Exception as e:
        logger.error(f"Failed to save prediction: {e}")


@router.post("/predict-news")
async def predict_news(
    input_data: NewsInput,
    background_tasks: BackgroundTasks,
):
    """
    Predict whether news is real or fake.
    Returns label, confidence score, credibility score, and highlighted text.
    """
    try:
        # Combine headline and text for analysis
        full_text = ""
        if input_data.headline:
            full_text = f"{input_data.headline}. {input_data.text}"
        else:
            full_text = input_data.text

        # Run prediction
        result = await predictor.predict(full_text)

        # Get highlighted suspicious words
        highlighted = highlight_suspicious_words(input_data.text, result["suspicious_words"])

        # Build response
        response = {
            "label": result["label"],          # "FAKE" or "REAL"
            "confidence": result["confidence"], # 0.0 - 1.0
            "credibility_score": result["credibility_score"],  # 0-100
            "suspicious_words": result["suspicious_words"],
            "highlighted_text": highlighted,
            "probabilities": {
                "fake": result["prob_fake"],
                "real": result["prob_real"],
            },
            "analysis": result["analysis"],
        }

        # Save to DB in background
        try:
            db = await get_database()
            record = {
                "headline": input_data.headline,
                "text": input_data.text,
                "source_url": input_data.source_url,
                "label": result["label"],
                "confidence": result["confidence"],
                "credibility_score": result["credibility_score"],
                "suspicious_words": result["suspicious_words"],
            }
            background_tasks.add_task(save_prediction_background, db, record)
        except Exception as e:
            logger.warning(f"DB save skipped: {e}")

        return response

    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail="Prediction failed")


@router.post("/predict-url")
async def predict_url(input_data: URLInput, background_tasks: BackgroundTasks):
    """
    Scrape article from URL and predict if it's fake or real.
    """
    try:
        # Scrape article content
        article = await scrape_article(input_data.url)

        if not article or not article.get("text"):
            raise HTTPException(
                status_code=422,
                detail="Could not extract article content from URL",
            )

        # Use the predict_news logic
        news_input = NewsInput(
            headline=article.get("title", ""),
            text=article["text"][:5000],  # Cap at 5000 chars
            source_url=input_data.url,
        )

        return await predict_news(news_input, background_tasks)

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"URL prediction error: {e}")
        raise HTTPException(status_code=500, detail="URL analysis failed")
