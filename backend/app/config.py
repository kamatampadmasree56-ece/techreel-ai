"""
TechReel AI — Application Configuration
"""
from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    # App
    app_name: str = "TechReel AI"
    app_version: str = "2.0.0"
    debug: bool = False
    log_level: str = "INFO"

    # Server
    port: int = 8000
    cors_origins: str = "http://localhost:5173,http://localhost:3000,http://localhost:4173,https://techreel-ai.vercel.app,https://techreel-ai-frontend.vercel.app"

    # AI Provider
    ai_api_key: Optional[str] = None
    ai_model: str = "gemini-1.5-flash"

    # Recommendation Engine Weights (configurable)
    weight_interest_match: float = 0.30
    weight_context_match: float = 0.20
    weight_technology_relevance: float = 0.15
    weight_educational_value: float = 0.15
    weight_career_value: float = 0.10
    weight_engagement_potential: float = 0.10
    penalty_hype: float = 0.20
    penalty_repetition: float = 0.10

    # Hype Filter Thresholds
    hype_rejection_threshold: float = 0.7   # above this = rejected
    hype_warning_threshold: float = 0.4     # above this = warned

    # Interest Inference
    min_confidence_threshold: float = 0.5
    max_recommendations: int = 5

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",")]

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
