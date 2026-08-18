"""
TechReel AI — API Schemas (Request/Response)
"""
from pydantic import BaseModel, Field
from typing import List, Optional
from app.models.models import ReelInput


class AnalyzeRequest(BaseModel):
    reels: List[ReelInput] = Field(..., min_length=1, max_length=50)
    student_id: str = Field(default="demo_student", max_length=100)


class RecommendRequest(BaseModel):
    reels: List[ReelInput] = Field(..., min_length=1, max_length=50)
    student_id: str = Field(default="demo_student", max_length=100)


class AnalyzeAndRecommendRequest(BaseModel):
    reels: List[ReelInput] = Field(..., min_length=1, max_length=50)
    student_id: str = Field(default="demo_student", max_length=100)


class HealthResponse(BaseModel):
    status: str = "ok"
    version: str
    ai_provider: str
    message: str
