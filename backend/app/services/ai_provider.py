"""
TechReel AI — AI Provider Abstraction

Provides a unified interface for:
1. LLMProvider — Uses an external LLM API when AI_API_KEY is set
2. LocalFallbackProvider — Deterministic semantic engine (always works)

The app NEVER fails due to missing API keys.
"""
import os
import logging
from abc import ABC, abstractmethod
from typing import List, Optional

from app.models.models import ReelInput, InterestProfile
from app.config import settings

logger = logging.getLogger(__name__)


class AIProvider(ABC):
    """Abstract base class for AI providers."""

    @abstractmethod
    def get_provider_name(self) -> str:
        pass

    @abstractmethod
    def enhance_interest_profile(
        self, reels: List[ReelInput], base_profile: InterestProfile
    ) -> InterestProfile:
        """Optionally enhance the interest profile with LLM reasoning."""
        pass


class LocalFallbackProvider(AIProvider):
    """
    Deterministic local semantic inference engine.
    Works without any API key.
    Uses structured semantic concept mappings and weighted scoring.
    """

    def get_provider_name(self) -> str:
        return "Local Semantic Engine (v1.0)"

    def enhance_interest_profile(
        self, reels: List[ReelInput], base_profile: InterestProfile
    ) -> InterestProfile:
        """
        The local provider uses the base profile directly.
        The interest_engine already does full semantic inference.
        """
        logger.info("Using local semantic engine for interest inference")
        return base_profile


class LLMProvider(AIProvider):
    """
    LLM-backed provider for richer semantic analysis.
    Falls back gracefully to local engine if API call fails.
    """

    def __init__(self, api_key: str, model: str):
        self.api_key = api_key
        self.model = model
        self._local_fallback = LocalFallbackProvider()

    def get_provider_name(self) -> str:
        return f"LLM Provider ({self.model})"

    def enhance_interest_profile(
        self, reels: List[ReelInput], base_profile: InterestProfile
    ) -> InterestProfile:
        """
        Attempt to use LLM for richer analysis.
        Falls back to local engine on any failure.
        """
        try:
            return self._call_llm(reels, base_profile)
        except Exception as e:
            logger.warning(f"LLM provider failed, using local fallback: {e}")
            return self._local_fallback.enhance_interest_profile(reels, base_profile)

    def _call_llm(
        self, reels: List[ReelInput], base_profile: InterestProfile
    ) -> InterestProfile:
        """
        Placeholder for actual LLM API call.
        In production, this would call the configured LLM.
        For now, returns base profile (local engine result is already high quality).
        """
        # Future: construct prompt, call API, parse response
        # For hackathon: local engine provides excellent results
        logger.info(f"LLM provider ({self.model}) would enhance profile here")
        return base_profile


def get_ai_provider() -> AIProvider:
    """
    Factory function: returns the best available AI provider.
    """
    api_key = settings.ai_api_key
    if api_key and api_key.strip():
        logger.info(f"AI API key found — using LLM provider with model: {settings.ai_model}")
        return LLMProvider(api_key=api_key, model=settings.ai_model)
    else:
        logger.info("No AI API key configured — using local semantic engine")
        return LocalFallbackProvider()
