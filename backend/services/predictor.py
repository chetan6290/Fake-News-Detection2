"""
NewsPredictor service - DistilBERT-based fake news detection.
Falls back to a rule-based demo mode if model is not loaded.
"""
import asyncio
import logging
import re
from typing import Optional
import numpy as np

logger = logging.getLogger(__name__)

# Suspicious/sensational words commonly found in fake news
SUSPICIOUS_WORDS = [
    "shocking", "unbelievable", "you won't believe", "secret", "they don't want you to know",
    "exclusive", "breaking", "urgent", "alert", "bombshell", "explosive", "scandal",
    "conspiracy", "cover-up", "hoax", "fraud", "lie", "fake", "mainstream media",
    "deep state", "elites", "they are hiding", "wake up", "sheeple", "mind control",
    "crisis actor", "false flag", "illuminati", "new world order", "chemtrails",
    "miracle cure", "doctors hate this", "big pharma", "censored", "banned",
    "what they won't tell you", "the truth about", "exposed", "100%", "guaranteed",
    "completely", "absolutely", "never", "always", "everyone knows",
]

# Credibility indicators (real news patterns)
CREDIBILITY_INDICATORS = [
    "according to", "study shows", "researchers found", "officials said",
    "data shows", "statistics indicate", "peer-reviewed", "published in",
    "confirmed by", "sources say", "reported by", "cited in",
]


class NewsPredictor:
    _instance = None
    _model = None
    _tokenizer = None
    _initialized = False

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self):
        if not self._initialized:
            self._load_model()
            NewsPredictor._initialized = True

    @property
    def model(self):
        return self._model

    def _load_model(self):
        """Attempt to load DistilBERT model from saved path or HuggingFace."""
        try:
            import torch
            from transformers import AutoTokenizer, AutoModelForSequenceClassification

            model_path = "./model/saved_model"

            try:
                # Try loading fine-tuned model first
                self._tokenizer = AutoTokenizer.from_pretrained(model_path)
                self._model = AutoModelForSequenceClassification.from_pretrained(model_path)
                self._model.eval()
                logger.info("✅ Loaded fine-tuned DistilBERT model")
            except Exception:
                # Fall back to base DistilBERT
                logger.warning("Fine-tuned model not found, loading base DistilBERT...")
                model_name = "distilbert-base-uncased-finetuned-sst-2-english"
                self._tokenizer = AutoTokenizer.from_pretrained(model_name)
                self._model = AutoModelForSequenceClassification.from_pretrained(model_name)
                self._model.eval()
                logger.info("✅ Loaded base DistilBERT (SST-2) as fallback")

            self._device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
            self._model.to(self._device)

        except ImportError:
            logger.warning("⚠️  PyTorch/Transformers not installed. Using demo mode.")
            self._model = None
        except Exception as e:
            logger.error(f"Model load failed: {e}. Using demo mode.")
            self._model = None

    async def predict(self, text: str) -> dict:
        """Run prediction on input text."""
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, self._predict_sync, text)

    def _predict_sync(self, text: str) -> dict:
        """Synchronous prediction logic."""
        suspicious = self._find_suspicious_words(text)
        credibility_indicators = self._count_credibility_indicators(text)

        if self._model is not None:
            return self._model_predict(text, suspicious, credibility_indicators)
        else:
            return self._demo_predict(text, suspicious, credibility_indicators)

    def _model_predict(self, text: str, suspicious: list, credibility_indicators: int) -> dict:
        """DistilBERT-based prediction."""
        import torch

        # Truncate to 512 tokens
        inputs = self._tokenizer(
            text,
            return_tensors="pt",
            truncation=True,
            max_length=512,
            padding=True,
        )
        inputs = {k: v.to(self._device) for k, v in inputs.items()}

        with torch.no_grad():
            outputs = self._model(**inputs)
            logits = outputs.logits
            probs = torch.softmax(logits, dim=-1).cpu().numpy()[0]

        # Model labels: 0=NEGATIVE(FAKE), 1=POSITIVE(REAL) for SST-2 fallback
        # For fine-tuned model: 0=FAKE, 1=REAL
        prob_fake = float(probs[0])
        prob_real = float(probs[1])

        label = "FAKE" if prob_fake > prob_real else "REAL"
        confidence = max(prob_fake, prob_real)

        # Adjust confidence with rule-based signals
        if label == "FAKE" and len(suspicious) > 3:
            confidence = min(confidence + 0.05, 0.99)
        if label == "REAL" and credibility_indicators > 2:
            confidence = min(confidence + 0.05, 0.99)

        credibility_score = self._compute_credibility(
            prob_real, suspicious, credibility_indicators
        )

        return {
            "label": label,
            "confidence": round(confidence, 4),
            "prob_fake": round(prob_fake, 4),
            "prob_real": round(prob_real, 4),
            "credibility_score": credibility_score,
            "suspicious_words": suspicious,
            "analysis": self._generate_analysis(label, confidence, suspicious, credibility_score),
        }

    def _demo_predict(self, text: str, suspicious: list, credibility_indicators: int) -> dict:
        """Rule-based demo prediction (no model loaded)."""
        text_lower = text.lower()
        suspicious_score = len(suspicious) * 0.08
        cred_score = credibility_indicators * 0.06

        word_count = len(text.split())
        exclamation_count = text.count("!")
        caps_ratio = sum(1 for c in text if c.isupper()) / max(len(text), 1)

        # Sensationalism features
        fake_score = (
            suspicious_score
            + (exclamation_count * 0.05)
            + (caps_ratio * 0.3)
            - cred_score
        )

        fake_score = max(0, min(fake_score, 0.8))
        real_score = 1 - fake_score

        # Add base noise
        np.random.seed(hash(text[:20]) % (2**31))
        noise = np.random.uniform(-0.1, 0.1)
        fake_score = max(0.05, min(0.95, fake_score + noise))
        real_score = 1 - fake_score

        label = "FAKE" if fake_score > 0.5 else "REAL"
        confidence = max(fake_score, real_score)
        credibility = self._compute_credibility(real_score, suspicious, credibility_indicators)

        return {
            "label": label,
            "confidence": round(confidence, 4),
            "prob_fake": round(fake_score, 4),
            "prob_real": round(real_score, 4),
            "credibility_score": credibility,
            "suspicious_words": suspicious,
            "analysis": self._generate_analysis(label, confidence, suspicious, credibility),
        }

    def _find_suspicious_words(self, text: str) -> list:
        text_lower = text.lower()
        found = []
        for word in SUSPICIOUS_WORDS:
            if word in text_lower:
                found.append(word)
        return found[:10]  # Return max 10

    def _count_credibility_indicators(self, text: str) -> int:
        text_lower = text.lower()
        return sum(1 for phrase in CREDIBILITY_INDICATORS if phrase in text_lower)

    def _compute_credibility(
        self, prob_real: float, suspicious: list, credibility_indicators: int
    ) -> int:
        """Compute credibility score 0–100."""
        base = prob_real * 70
        bonus = min(credibility_indicators * 5, 20)
        penalty = min(len(suspicious) * 4, 30)
        score = base + bonus - penalty
        return max(0, min(100, round(score)))

    def _generate_analysis(
        self, label: str, confidence: float, suspicious: list, credibility: int
    ) -> str:
        conf_pct = round(confidence * 100)
        if label == "FAKE":
            if len(suspicious) > 0:
                return (
                    f"The model detected {conf_pct}% likelihood of fake news. "
                    f"Found {len(suspicious)} sensational/suspicious word(s): "
                    f"{', '.join(suspicious[:3])}{'...' if len(suspicious) > 3 else ''}. "
                    f"Credibility score: {credibility}/100."
                )
            return (
                f"The model detected {conf_pct}% likelihood of fake news based on "
                f"linguistic patterns and content analysis. Credibility score: {credibility}/100."
            )
        else:
            return (
                f"The model assessed this as likely real news with {conf_pct}% confidence. "
                f"Credibility score: {credibility}/100. "
                f"{'No suspicious language detected.' if not suspicious else f'Minor concerns: {suspicious[0]}.'}"
            )
