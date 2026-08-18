"""
TechReel AI — Recommendation Engine

Generates diverse, high-quality technology Reel recommendations based
on the inferred interest profile.

Scoring model:
  score = 0.30 * interest_match
        + 0.20 * context_match
        + 0.15 * technology_relevance
        + 0.15 * educational_value
        + 0.10 * career_value
        + 0.10 * engagement_potential
        - 0.20 * hype_penalty
        - 0.10 * repetition_penalty

All weights are configurable via config.py.
"""
from typing import List, Dict, Any, Optional
import logging
import random

from app.models.models import (
    ReelInput, InterestProfile, RecommendedReel, RecommendationScores,
    RejectedCandidate, Category, Difficulty, Confidence
)
from app.services.hype_filter import filter_candidate
from app.config import settings

logger = logging.getLogger(__name__)


# ─────────────────────────────────────────────────────────────────────────────
# Candidate Technology Reels
# These are the pool of recommendations the engine can choose from.
# Each has rich metadata for scoring.
# ─────────────────────────────────────────────────────────────────────────────

RECOMMENDATION_CANDIDATES = [
    {
        "id": "rec_001",
        "title": "How Software Engineers Think About Scalable Backend Systems",
        "description": "A deep dive into how senior engineers approach system design — load balancers, databases, caching, and microservices",
        "category": "HLD",
        "difficulty": "Intermediate",
        "tags": ["system design", "scalability", "backend", "architecture"],
        "interest_domains": ["Software Engineering", "System Design", "Backend Development"],
        "technology_relevance": 0.95,
        "educational_value": 0.9,
        "career_value": 0.85,
        "engagement_potential": 0.8,
        "technical_depth": 0.8,
        "hype_score_override": None,  # let filter compute
    },
    {
        "id": "rec_002",
        "title": "LeetCode Patterns Every SWE Interview Asks — Explained Visually",
        "description": "The 15 most common algorithmic patterns that appear in software engineering interviews at top companies",
        "category": "DSA",
        "difficulty": "Intermediate",
        "tags": ["DSA", "algorithms", "interview", "LeetCode", "patterns"],
        "interest_domains": ["Software Engineering", "DSA", "Career Development"],
        "technology_relevance": 0.85,
        "educational_value": 0.9,
        "career_value": 0.95,
        "engagement_potential": 0.85,
        "technical_depth": 0.75,
        "hype_score_override": None,
    },
    {
        "id": "rec_003",
        "title": "What Actually Happens When You Type a URL in Your Browser",
        "description": "From DNS resolution to TCP/IP to HTTP to rendering — the full technical journey explained clearly",
        "category": "HLD",
        "difficulty": "Intermediate",
        "tags": ["networking", "system design", "web", "fundamentals"],
        "interest_domains": ["Software Engineering", "System Design", "Networking"],
        "technology_relevance": 0.9,
        "educational_value": 0.95,
        "career_value": 0.8,
        "engagement_potential": 0.75,
        "technical_depth": 0.7,
        "hype_score_override": None,
    },
    {
        "id": "rec_004",
        "title": "How AI Coding Assistants Actually Fit Into Software Development",
        "description": "An honest look at where AI tools like GitHub Copilot help, where they fail, and how senior engineers use them effectively",
        "category": "AI",
        "difficulty": "Beginner",
        "tags": ["AI", "productivity", "developer tools", "Copilot", "real-world"],
        "interest_domains": ["AI/ML", "Software Engineering", "Developer Tools"],
        "technology_relevance": 0.9,
        "educational_value": 0.8,
        "career_value": 0.75,
        "engagement_potential": 0.85,
        "technical_depth": 0.55,
        "hype_score_override": None,
    },
    {
        "id": "rec_005",
        "title": "Developer Productivity Setup in 2024 — What Actually Matters",
        "description": "Evidence-based look at hardware, tools, and environment setup that actually improves developer productivity",
        "category": "Hardware",
        "difficulty": "Beginner",
        "tags": ["developer setup", "hardware", "productivity", "tools"],
        "interest_domains": ["Hardware", "Software Engineering", "Developer Tools"],
        "technology_relevance": 0.85,
        "educational_value": 0.75,
        "career_value": 0.65,
        "engagement_potential": 0.8,
        "technical_depth": 0.5,
        "hype_score_override": None,
    },
    {
        "id": "rec_006",
        "title": "Understanding Cloud Architecture: AWS vs GCP vs Azure for Developers",
        "description": "Practical comparison of the three major cloud providers from a developer perspective — when to use which",
        "category": "Cloud",
        "difficulty": "Intermediate",
        "tags": ["cloud", "AWS", "GCP", "Azure", "architecture"],
        "interest_domains": ["Software Engineering", "Cloud", "System Design"],
        "technology_relevance": 0.9,
        "educational_value": 0.85,
        "career_value": 0.85,
        "engagement_potential": 0.75,
        "technical_depth": 0.75,
        "hype_score_override": None,
    },
    {
        "id": "rec_007",
        "title": "How to Build a Strong Software Engineering Portfolio from Scratch",
        "description": "Practical guide to building projects that demonstrate real skills — not tutorial clones — based on what hiring managers actually look at",
        "category": "Career",
        "difficulty": "Beginner",
        "tags": ["career", "portfolio", "projects", "hiring", "interview"],
        "interest_domains": ["Career Development", "Software Engineering", "Professional Growth"],
        "technology_relevance": 0.75,
        "educational_value": 0.85,
        "career_value": 0.95,
        "engagement_potential": 0.85,
        "technical_depth": 0.45,
        "hype_score_override": None,
    },
    {
        "id": "rec_008",
        "title": "Cybersecurity for Developers — What Every Engineer Should Know",
        "description": "Essential security concepts every software engineer needs: SQL injection, XSS, authentication, OWASP top 10",
        "category": "Cybersecurity",
        "difficulty": "Intermediate",
        "tags": ["security", "OWASP", "web security", "authentication", "developer"],
        "interest_domains": ["Cybersecurity", "Software Engineering", "Backend Development"],
        "technology_relevance": 0.9,
        "educational_value": 0.9,
        "career_value": 0.8,
        "engagement_potential": 0.75,
        "technical_depth": 0.7,
        "hype_score_override": None,
    },
    {
        "id": "rec_009",
        "title": "Java vs Python vs Go for Backend Development in 2024",
        "description": "Technical comparison of backend languages — performance, ecosystem, and when each is the right choice",
        "category": "Java",
        "difficulty": "Intermediate",
        "tags": ["Java", "Python", "Go", "backend", "comparison"],
        "interest_domains": ["Software Engineering", "Programming", "Backend Development"],
        "technology_relevance": 0.85,
        "educational_value": 0.85,
        "career_value": 0.8,
        "engagement_potential": 0.8,
        "technical_depth": 0.75,
        "hype_score_override": None,
    },
    {
        "id": "rec_010",
        "title": "How Neural Networks Learn: Backpropagation Explained Visually",
        "description": "Step-by-step visual explanation of how neural networks train using gradient descent and backpropagation",
        "category": "AI",
        "difficulty": "Advanced",
        "tags": ["AI", "neural networks", "machine learning", "deep learning", "fundamentals"],
        "interest_domains": ["AI/ML", "Data Science", "Software Engineering"],
        "technology_relevance": 0.95,
        "educational_value": 0.95,
        "career_value": 0.8,
        "engagement_potential": 0.8,
        "technical_depth": 0.9,
        "hype_score_override": None,
    },
    # Rejected candidates (high hype — for demo purposes)
    {
        "id": "rec_bad_001",
        "title": "10 AI Tools That Will Get You a Job in 7 Days GUARANTEED 🔥",
        "description": "These AI tools will replace coding — learn them in 1 day and get $200K no degree needed",
        "category": "AI",
        "difficulty": "Beginner",
        "tags": ["AI", "clickbait", "hype"],
        "interest_domains": ["AI/ML"],
        "technology_relevance": 0.3,
        "educational_value": 0.1,
        "career_value": 0.1,
        "engagement_potential": 0.5,
        "technical_depth": 0.05,
        "hype_score_override": None,
    },
    {
        "id": "rec_bad_002",
        "title": "Learn Java in 24 Hours — Get $180K Salary Without Experience!",
        "description": "Master Java in 1 day, guaranteed job offer, no experience no degree needed",
        "category": "Java",
        "difficulty": "Beginner",
        "tags": ["Java", "clickbait", "hype"],
        "interest_domains": ["Programming"],
        "technology_relevance": 0.4,
        "educational_value": 0.1,
        "career_value": 0.05,
        "engagement_potential": 0.4,
        "technical_depth": 0.1,
        "hype_score_override": None,
    },
]


def compute_interest_match(candidate: Dict, interest_profile: InterestProfile) -> float:
    """
    Compute how well a candidate recommendation matches the inferred interest profile.
    Uses domain overlap (semantic matching), not keyword matching.
    """
    candidate_domains = set(candidate.get("interest_domains", []))
    primary = interest_profile.primary_interest

    # Primary interest match
    primary_match = 0.0
    for domain in candidate_domains:
        if domain.lower() in primary.lower() or primary.lower() in domain.lower():
            primary_match = 0.9
            break
        # Partial semantic match
        primary_words = set(primary.lower().split())
        domain_words = set(domain.lower().split())
        overlap = primary_words.intersection(domain_words)
        if overlap:
            primary_match = max(primary_match, 0.5 + len(overlap) * 0.1)

    # Secondary interest match
    secondary_match = 0.0
    secondary_interests_set = {s["interest"].lower() for s in interest_profile.secondary_interests}
    for domain in candidate_domains:
        if domain.lower() in secondary_interests_set:
            secondary_match = max(secondary_match, 0.6)
        for sec in secondary_interests_set:
            if domain.lower() in sec or sec in domain.lower():
                secondary_match = max(secondary_match, 0.4)

    return min(1.0, primary_match * 0.7 + secondary_match * 0.3)


def compute_repetition_penalty(candidate: Dict, reels: List[ReelInput]) -> float:
    """
    Penalize recommendations that are too similar to what the student already watched.
    This drives diversity.
    """
    candidate_tags = set(t.lower() for t in candidate.get("tags", []))
    
    repetition_score = 0.0
    for reel in reels:
        reel_topics = set([reel.topic.lower()] + [s.lower() for s in reel.subtopics])
        overlap = candidate_tags.intersection(reel_topics)
        if overlap:
            repetition_score = max(repetition_score, len(overlap) / max(len(candidate_tags), 1))

    return min(1.0, repetition_score)


def compute_recommendation_score(
    candidate: Dict,
    interest_profile: InterestProfile,
    reels: List[ReelInput],
    hype_info: Dict,
) -> RecommendationScores:
    """Compute the full recommendation score with all factors."""
    
    interest_match = compute_interest_match(candidate, interest_profile)
    
    # Context match: does this fit the student's apparent intent?
    # Career-focused students score career content higher
    career_reels = sum(1 for r in reels if r.career_relevance > 0.7)
    context_match = candidate["career_value"] if career_reels >= 2 else candidate["educational_value"]
    
    technology_relevance = candidate["technology_relevance"]
    educational_value = candidate["educational_value"]
    career_value = candidate["career_value"]
    engagement_potential = candidate["engagement_potential"]
    hype_penalty = hype_info["hype_score"]
    repetition_penalty = compute_repetition_penalty(candidate, reels)

    # Weighted score
    raw_score = (
        settings.weight_interest_match * interest_match +
        settings.weight_context_match * context_match +
        settings.weight_technology_relevance * technology_relevance +
        settings.weight_educational_value * educational_value +
        settings.weight_career_value * career_value +
        settings.weight_engagement_potential * engagement_potential -
        settings.penalty_hype * hype_penalty -
        settings.penalty_repetition * repetition_penalty
    )

    # Normalize to 0-100
    # Max theoretical score without penalties: 1.0
    final_score = max(0.0, min(100.0, raw_score * 100))

    # Quality score (content quality, not interest match)
    quality_score = (
        educational_value * 0.4 +
        technology_relevance * 0.3 +
        career_value * 0.2 +
        (1 - hype_penalty) * 0.1
    ) * 100

    hype_score_display = hype_penalty * 100
    diversity_score = (1 - repetition_penalty) * 100

    return RecommendationScores(
        interest_match=round(interest_match, 3),
        context_match=round(context_match, 3),
        technology_relevance=round(technology_relevance, 3),
        educational_value=round(educational_value, 3),
        career_value=round(career_value, 3),
        engagement_potential=round(engagement_potential, 3),
        hype_penalty=round(hype_penalty, 3),
        repetition_penalty=round(repetition_penalty, 3),
        final_score=round(final_score, 1),
        quality_score=round(quality_score, 1),
        hype_score=round(hype_score_display, 1),
        diversity_score=round(diversity_score, 1),
    )


def get_confidence_label(score: float) -> Confidence:
    if score >= 75:
        return Confidence.HIGH
    elif score >= 50:
        return Confidence.MEDIUM
    else:
        return Confidence.LOW


def generate_recommendation(
    reels: List[ReelInput],
    interest_profile: InterestProfile,
    rejection_threshold: float = None,
) -> tuple:
    """
    Generate the best recommendation and return (recommendation, rejected_candidates).
    """
    if rejection_threshold is None:
        rejection_threshold = settings.hype_rejection_threshold

    rejected_candidates: List[RejectedCandidate] = []
    scored_candidates = []

    for candidate in RECOMMENDATION_CANDIDATES:
        # Apply hype filter
        hype_info = filter_candidate(
            candidate["title"],
            candidate.get("description", ""),
            rejection_threshold=rejection_threshold,
        )

        if hype_info["rejected"]:
            rejected_candidates.append(RejectedCandidate(
                title=candidate["title"],
                category=candidate["category"],
                rejection_reason=hype_info.get("rejection_reason", "High hype score"),
                hype_score=round(hype_info["hype_score"] * 100, 1),
                hype_patterns_found=hype_info["hype_patterns_found"],
            ))
            continue

        scores = compute_recommendation_score(candidate, interest_profile, reels, hype_info)
        scored_candidates.append((candidate, scores, hype_info))

    if not scored_candidates:
        # Safety fallback: use highest scoring even if borderline
        scored_candidates = []
        for candidate in RECOMMENDATION_CANDIDATES[:3]:
            hype_info = filter_candidate(candidate["title"], candidate.get("description", ""))
            scores = compute_recommendation_score(candidate, interest_profile, reels, hype_info)
            scored_candidates.append((candidate, scores, hype_info))

    # Sort by final score descending
    scored_candidates.sort(key=lambda x: x[1].final_score, reverse=True)
    best_candidate, best_scores, _ = scored_candidates[0]

    # Determine difficulty
    try:
        difficulty = Difficulty(best_candidate["difficulty"])
    except ValueError:
        difficulty = Difficulty.INTERMEDIATE

    # Determine category
    try:
        category = Category(best_candidate["category"])
    except ValueError:
        category = Category.OTHER

    confidence = get_confidence_label(best_scores.final_score)

    return RecommendedReel(
        title=best_candidate["title"],
        description=best_candidate["description"],
        category=category,
        difficulty=difficulty,
        confidence=confidence,
        match_percentage=best_scores.final_score,
        scores=best_scores,
        why_recommended=(
            f"Your interaction history shows strong signals for {interest_profile.primary_interest}. "
            f"This recommendation addresses {', '.join(best_candidate['tags'][:3])}, "
            f"which directly aligns with your inferred interest profile."
        ),
        why_not_surface_match=(
            "A simple keyword system would only match your most-watched topic. "
            "Our system analyzes all your interactions together to find the broader interest "
            "they collectively represent."
        ),
        interest_connection=(
            f"Interest match: {round(best_scores.interest_match * 100)}% with '{interest_profile.primary_interest}'. "
            f"This content scores {round(best_scores.educational_value * 100)}% on educational value "
            f"and {round(best_scores.career_value * 100)}% on career relevance."
        ),
        tags=best_candidate.get("tags", []),
    ), rejected_candidates, scored_candidates
