"""
TechReel AI — Pydantic Models
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from enum import Enum


class Category(str, Enum):
    AI = "AI"
    DSA = "DSA"
    JAVA = "Java"
    HLD = "HLD"
    CYBERSECURITY = "Cybersecurity"
    CLOUD = "Cloud"
    HARDWARE = "Hardware"
    CAREER = "Career"
    PROGRAMMING = "Programming"
    BACKEND = "Backend"
    FRONTEND = "Frontend"
    DEVOPS = "DevOps"
    ENTERTAINMENT = "Entertainment"
    OTHER = "Other"


class Difficulty(str, Enum):
    BEGINNER = "Beginner"
    INTERMEDIATE = "Intermediate"
    ADVANCED = "Advanced"


class Confidence(str, Enum):
    HIGH = "High"
    MEDIUM = "Medium"
    LOW = "Low"


class ReelInput(BaseModel):
    id: str
    title: str
    description: str = ""
    topic: str
    subtopics: List[str] = []
    context: str = ""
    category: str = "Other"
    intent: str = "entertainment"
    sentiment: str = "neutral"
    technical_depth: float = Field(default=0.5, ge=0.0, le=1.0)
    career_relevance: float = Field(default=0.5, ge=0.0, le=1.0)
    technology_relevance: float = Field(default=0.5, ge=0.0, le=1.0)
    educational_value: float = Field(default=0.5, ge=0.0, le=1.0)
    duration_seconds: int = 30
    watch_percentage: float = Field(default=50.0, ge=0.0, le=100.0)
    liked: bool = False
    saved: bool = False
    shared: bool = False
    replayed: bool = False
    skip_rate: float = Field(default=0.0, ge=0.0, le=1.0)
    creator_category: str = "general"


class InterestSignal(BaseModel):
    signal: str
    strength: float = Field(ge=0.0, le=1.0)
    source_reels: List[str] = []
    evidence: str = ""


class InterestNode(BaseModel):
    id: str
    label: str
    interest: str
    strength: float = Field(ge=0.0, le=1.0)
    parent: Optional[str] = None
    children: List[str] = []
    supporting_reels: List[str] = []
    evidence: List[str] = []


class InterestProfile(BaseModel):
    primary_interest: str
    primary_strength: float = Field(ge=0.0, le=1.0)
    secondary_interests: List[Dict[str, Any]] = []
    signals: List[InterestSignal] = []
    confidence: float = Field(ge=0.0, le=1.0)
    graph_nodes: List[InterestNode] = []
    graph_edges: List[Dict[str, str]] = []
    evidence_summary: str = ""
    behavioral_summary: str = ""


class RecommendationScores(BaseModel):
    interest_match: float = Field(ge=0.0, le=1.0)
    context_match: float = Field(ge=0.0, le=1.0)
    technology_relevance: float = Field(ge=0.0, le=1.0)
    educational_value: float = Field(ge=0.0, le=1.0)
    career_value: float = Field(ge=0.0, le=1.0)
    engagement_potential: float = Field(ge=0.0, le=1.0)
    hype_penalty: float = Field(ge=0.0, le=1.0)
    repetition_penalty: float = Field(ge=0.0, le=1.0)
    final_score: float = Field(ge=0.0, le=100.0)
    quality_score: float = Field(ge=0.0, le=100.0)
    hype_score: float = Field(ge=0.0, le=100.0)
    diversity_score: float = Field(ge=0.0, le=100.0)


class RejectedCandidate(BaseModel):
    title: str
    category: str
    rejection_reason: str
    hype_score: float
    hype_patterns_found: List[str] = []


class RecommendedReel(BaseModel):
    title: str
    description: str
    category: Category
    difficulty: Difficulty
    confidence: Confidence
    match_percentage: float = Field(ge=0.0, le=100.0)
    scores: RecommendationScores
    why_recommended: str
    why_not_surface_match: str
    interest_connection: str
    tags: List[str] = []


class AnalysisResult(BaseModel):
    student_id: str
    reels_analyzed: int
    interest_profile: InterestProfile
    recommendation: RecommendedReel
    current_reel_reference: str
    interest_detected: str
    evidence: List[str]
    avoided_recommendations: List[str]
    rejected_candidates: List[RejectedCandidate]
    naive_recommendation: str
    ai_provider_used: str
    tech_affinity_score: float = Field(ge=0.0, le=100.0)
    analysis_steps: List[str] = []
