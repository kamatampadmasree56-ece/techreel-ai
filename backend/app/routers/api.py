"""
TechReel AI — API Routers
"""
import json
import os
from pathlib import Path
from typing import List

from fastapi import APIRouter, HTTPException
import logging

from app.schemas.schemas import (
    AnalyzeRequest, AnalyzeAndRecommendRequest, HealthResponse
)
from app.models.models import ReelInput, AnalysisResult
from app.services.interest_engine import infer_interests
from app.services.recommendation_engine import generate_recommendation
from app.services.explanation_engine import build_analysis_result
from app.services.ai_provider import get_ai_provider
from app.config import settings

logger = logging.getLogger(__name__)

router = APIRouter()

# Cache provider instance
_ai_provider = None

def get_provider():
    global _ai_provider
    if _ai_provider is None:
        _ai_provider = get_ai_provider()
    return _ai_provider


def load_demo_reels() -> List[ReelInput]:
    """Load demo reels from JSON file."""
    data_path = Path(__file__).parent.parent.parent / "data" / "demo_reels.json"
    with open(data_path, "r") as f:
        reels_data = json.load(f)
    return [ReelInput(**r) for r in reels_data]


# ─── Health ───────────────────────────────────────────────────────────────────

@router.get("/health", response_model=HealthResponse)
async def health_check():
    provider = get_provider()
    return HealthResponse(
        status="ok",
        version=settings.app_version,
        ai_provider=provider.get_provider_name(),
        message="TechReel AI backend is running",
    )


# ─── Demo Data ────────────────────────────────────────────────────────────────

@router.get("/demo/reels")
async def get_demo_reels():
    """Return the built-in demo reel dataset."""
    try:
        reels = load_demo_reels()
        return {
            "reels": [r.model_dump() for r in reels],
            "count": len(reels),
            "description": "Demo dataset: 8 fictional Reels demonstrating the trap scenario",
        }
    except Exception as e:
        logger.error(f"Failed to load demo reels: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to load demo data: {str(e)}")


@router.get("/presets")
async def get_presets():
    """Return selectable student profile presets."""
    try:
        presets_path = Path(__file__).parent.parent.parent / "data" / "presets.json"
        with open(presets_path, "r") as f:
            presets_data = json.load(f)
        return presets_data
    except Exception as e:
        logger.error(f"Failed to load presets: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to load presets: {str(e)}")


# ─── Analysis ─────────────────────────────────────────────────────────────────

@router.post("/analyze")
async def analyze_reels(request: AnalyzeRequest):
    """Analyze Reels and return interest profile only."""
    try:
        provider = get_provider()
        base_profile = infer_interests(request.reels)
        profile = provider.enhance_interest_profile(request.reels, base_profile)
        return {
            "student_id": request.student_id,
            "reels_analyzed": len(request.reels),
            "interest_profile": profile.model_dump(),
            "ai_provider": provider.get_provider_name(),
        }
    except Exception as e:
        logger.error(f"Analysis failed: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@router.post("/infer-interests")
async def infer_interests_endpoint(request: AnalyzeRequest):
    """Alias for /analyze."""
    return await analyze_reels(request)


@router.post("/recommend")
async def recommend(request: AnalyzeRequest):
    """Generate recommendation based on Reel history."""
    try:
        provider = get_provider()
        base_profile = infer_interests(request.reels)
        profile = provider.enhance_interest_profile(request.reels, base_profile)
        recommendation, rejected, scored = generate_recommendation(request.reels, profile)
        return {
            "student_id": request.student_id,
            "recommendation": recommendation.model_dump(),
            "rejected_candidates": [r.model_dump() for r in rejected],
            "ai_provider": provider.get_provider_name(),
        }
    except Exception as e:
        logger.error(f"Recommendation failed: {e}")
        raise HTTPException(status_code=500, detail=f"Recommendation failed: {str(e)}")


# ─── Full Pipeline ────────────────────────────────────────────────────────────

@router.post("/analyze-and-recommend", response_model=AnalysisResult)
async def analyze_and_recommend(request: AnalyzeAndRecommendRequest):
    """
    Main endpoint: Full analysis pipeline.
    1. Parse reels
    2. Infer interests (semantic, not keyword)
    3. Enhance with AI provider
    4. Generate recommendation (with hype filter + diversity)
    5. Build explanation
    6. Return complete result
    """
    try:
        provider = get_provider()
        
        # Step 1: Infer interests
        base_profile = infer_interests(request.reels)
        profile = provider.enhance_interest_profile(request.reels, base_profile)
        
        # Step 2: Generate recommendation
        recommendation, rejected, scored = generate_recommendation(request.reels, profile)
        
        # Step 3: Build full analysis result
        result = build_analysis_result(
            student_id=request.student_id,
            reels=request.reels,
            interest_profile=profile,
            recommendation=recommendation,
            rejected_candidates=rejected,
            ai_provider_used=provider.get_provider_name(),
        )
        
        return result
    except Exception as e:
        logger.error(f"Full pipeline failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Analysis pipeline failed: {str(e)}")


# ─── Convenience GET endpoints ────────────────────────────────────────────────

@router.get("/interests")
async def get_demo_interests():
    """Run analysis on demo data and return interests."""
    reels = load_demo_reels()
    provider = get_provider()
    base_profile = infer_interests(reels)
    profile = provider.enhance_interest_profile(reels, base_profile)
    return {"interest_profile": profile.model_dump(), "ai_provider": provider.get_provider_name()}


@router.get("/recommendations")
async def get_demo_recommendations():
    """Run full pipeline on demo data."""
    reels = load_demo_reels()
    provider = get_provider()
    base_profile = infer_interests(reels)
    profile = provider.enhance_interest_profile(reels, base_profile)
    recommendation, rejected, _ = generate_recommendation(reels, profile)
    result = build_analysis_result(
        student_id="demo_student",
        reels=reels,
        interest_profile=profile,
        recommendation=recommendation,
        rejected_candidates=rejected,
        ai_provider_used=provider.get_provider_name(),
    )
    return result.model_dump()


# ─── Hype Check ───────────────────────────────────────────────────────────────

@router.post("/hype-check")
async def hype_check(payload: dict):
    """
    Run the hype filter on a single candidate title + description.
    Returns hype_score, quality_signals, rejection decision.
    """
    try:
        from app.services.hype_filter import filter_candidate, compute_hype_score
        title = payload.get("title", "")
        description = payload.get("description", "")
        threshold = payload.get("threshold", 0.7)
        result = filter_candidate(title, description, rejection_threshold=threshold)
        return result
    except Exception as e:
        logger.error(f"Hype check failed: {e}")
        raise HTTPException(status_code=500, detail=f"Hype check failed: {str(e)}")


# ─── Trap Demo ────────────────────────────────────────────────────────────────

@router.get("/demo/trap")
async def get_trap_demo():
    """
    The built-in trap scenario:
    Java + Coding Interview + Software Engineer Lifestyle + Laptop
    → Should infer Software Engineering (NOT just Java)
    """
    trap_reels = [
        ReelInput(
            id="trap_001", title="Java memes that only programmers understand 😂",
            description="Compilation of relatable Java programming memes",
            topic="Java", subtopics=["programming", "backend", "meme"],
            context="programming meme", category="Programming",
            intent="entertainment", sentiment="humorous",
            technical_depth=0.3, career_relevance=0.4, technology_relevance=0.7,
            educational_value=0.2, duration_seconds=30, watch_percentage=95,
            liked=True, saved=False, shared=True, replayed=True, skip_rate=0.05,
            creator_category="programming_humor"
        ),
        ReelInput(
            id="trap_002", title="A day in the life of a Software Engineer at Meta",
            description="Senior SWE daily routine: code reviews, system design, meetings",
            topic="Software Engineering", subtopics=["career", "lifestyle", "big tech"],
            context="software engineer lifestyle", category="Career",
            intent="inspiration", sentiment="positive",
            technical_depth=0.5, career_relevance=0.9, technology_relevance=0.85,
            educational_value=0.6, duration_seconds=60, watch_percentage=88,
            liked=True, saved=True, shared=False, replayed=False, skip_rate=0.12,
            creator_category="tech_career"
        ),
        ReelInput(
            id="trap_003", title="When the interviewer asks you to implement quicksort 💀",
            description="Comedy skit about coding interviews and LeetCode problems",
            topic="Coding Interviews", subtopics=["DSA", "LeetCode", "technical interview"],
            context="coding interview joke", category="Career",
            intent="entertainment", sentiment="humorous",
            technical_depth=0.6, career_relevance=0.85, technology_relevance=0.75,
            educational_value=0.4, duration_seconds=45, watch_percentage=92,
            liked=True, saved=True, shared=True, replayed=True, skip_rate=0.08,
            creator_category="programming_humor"
        ),
        ReelInput(
            id="trap_004", title="MacBook Pro M3 vs Dell XPS 15 for Developers",
            description="Which laptop is better for software development?",
            topic="Laptop Comparison", subtopics=["hardware", "MacBook", "developer setup"],
            context="hardware for developers", category="Hardware",
            intent="information", sentiment="neutral",
            technical_depth=0.7, career_relevance=0.6, technology_relevance=0.9,
            educational_value=0.65, duration_seconds=90, watch_percentage=78,
            liked=True, saved=True, shared=False, replayed=False, skip_rate=0.22,
            creator_category="tech_review"
        ),
    ]

    provider = get_provider()
    base_profile = infer_interests(trap_reels)
    profile = provider.enhance_interest_profile(trap_reels, base_profile)
    recommendation, rejected, _ = generate_recommendation(trap_reels, profile)
    result = build_analysis_result(
        student_id="trap_demo",
        reels=trap_reels,
        interest_profile=profile,
        recommendation=recommendation,
        rejected_candidates=rejected,
        ai_provider_used=provider.get_provider_name(),
    )

    # Naive recommendation: what a keyword system would do
    naive_rec = "Another Java Meme / Generic Java Tutorial (keyword match on 'Java')"

    return {
        "trap_reels": [r.model_dump() for r in trap_reels],
        "naive_recommendation": naive_rec,
        "ai_result": result.model_dump(),
        "trap_explanation": (
            "A simple keyword system sees 'Java' in one reel and recommends more Java. "
            "TechReel AI analyzes all 4 reels together: Java + Coding Interview + "
            "SWE Lifestyle + Laptop → Software Engineering interest → "
            "recommends System Design / DSA / Career content."
        ),
    }
