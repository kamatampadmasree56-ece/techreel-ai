"""
TechReel AI — Explanation Engine

Generates human-readable explanations for every recommendation.
Explains WHY, what evidence was used, and what was avoided.
"""
from typing import List, Dict, Any
from app.models.models import (
    ReelInput, InterestProfile, RecommendedReel, AnalysisResult,
    RejectedCandidate
)


def generate_evidence_list(
    reels: List[ReelInput],
    interest_profile: InterestProfile,
) -> List[str]:
    """Generate bullet-point evidence items."""
    evidence = []

    high_engagement = [r for r in reels if r.watch_percentage > 70 and (r.liked or r.saved)]
    if high_engagement:
        for r in high_engagement[:3]:
            evidence.append(
                f"Watched '{r.title[:50]}...' at {r.watch_percentage}% completion"
                + (" + saved" if r.saved else "")
                + (" + liked" if r.liked else "")
            )

    for signal in interest_profile.signals[:3]:
        evidence.append(signal.signal)

    return evidence


def generate_why_explanation(
    recommendation: RecommendedReel,
    interest_profile: InterestProfile,
    reels: List[ReelInput],
    rejected: List[RejectedCandidate],
) -> str:
    """Generate the full 'Why this recommendation?' explanation."""
    
    top_topics = list(set(r.topic for r in reels if r.watch_percentage > 60))
    
    explanation_parts = [
        f"You interacted with content about: {', '.join(top_topics[:4])}.",
        "",
        f"Together, these signals indicate a broader interest in **{interest_profile.primary_interest}** "
        f"rather than any single topic in isolation.",
        "",
        f"This recommendation ({recommendation.title[:60]}...) introduces "
        f"{', '.join(recommendation.tags[:3])}, which is a natural next step based on your inferred interest.",
    ]

    if rejected:
        explanation_parts.extend([
            "",
            f"⚠️ {len(rejected)} candidate(s) were rejected by the hype filter, including: "
            f"'{rejected[0].title[:50]}...' (hype score: {rejected[0].hype_score}/100).",
        ])

    return "\n".join(explanation_parts)


def generate_naive_recommendation(reels: List[ReelInput]) -> str:
    """What a keyword-matching system would have recommended."""
    # Find most watched tech topic
    tech_reels = sorted(
        [r for r in reels if r.technology_relevance > 0.5],
        key=lambda r: r.watch_percentage,
        reverse=True,
    )
    if tech_reels:
        return f"Another '{tech_reels[0].topic}' Reel (keyword match)"
    return "Generic popular content"


def generate_avoided_list(reels: List[ReelInput], interest_profile: InterestProfile) -> List[str]:
    """List what was deliberately avoided in recommendations."""
    avoided = []
    
    dominant_topics = {}
    for r in reels:
        dominant_topics[r.topic] = dominant_topics.get(r.topic, 0) + 1

    for topic, count in dominant_topics.items():
        if count >= 2:
            avoided.append(
                f"More '{topic}' content (already seen {count} reels — "
                "diversity engine prevents repetition)"
            )

    avoided.append("Hype/clickbait content (filtered by quality engine)")
    avoided.append("Entertainment content unrelated to tech interest")

    return avoided[:4]


def build_analysis_result(
    student_id: str,
    reels: List[ReelInput],
    interest_profile: InterestProfile,
    recommendation: RecommendedReel,
    rejected_candidates: List[RejectedCandidate],
    ai_provider_used: str,
) -> AnalysisResult:
    """Assemble the complete analysis result."""

    evidence = generate_evidence_list(reels, interest_profile)
    avoided = generate_avoided_list(reels, interest_profile)
    naive = generate_naive_recommendation(reels)

    # Tech affinity score: how tech-oriented is this student?
    tech_affinity = (
        sum(r.technology_relevance for r in reels) / len(reels) * 100
        if reels else 0
    )

    analysis_steps = [
        "✓ Parsing Reel context and metadata",
        "✓ Extracting semantic signals per Reel",
        "✓ Analyzing behavioral interaction signals",
        "✓ Mapping topics to semantic concept domains",
        "✓ Building cross-content relationship graph",
        "✓ Inferring broader interest profile",
        "✓ Running hype/quality filter on candidates",
        "✓ Scoring recommendation candidates",
        "✓ Applying diversity engine",
        "✓ Generating recommendation with explanation",
    ]

    current_reel_titles = [r.title for r in reels if r.watch_percentage > 80]
    current_reel_ref = current_reel_titles[0][:60] if current_reel_titles else reels[-1].title[:60]

    return AnalysisResult(
        student_id=student_id,
        reels_analyzed=len(reels),
        interest_profile=interest_profile,
        recommendation=recommendation,
        current_reel_reference=current_reel_ref,
        interest_detected=interest_profile.primary_interest,
        evidence=evidence,
        avoided_recommendations=avoided,
        rejected_candidates=rejected_candidates,
        naive_recommendation=naive,
        ai_provider_used=ai_provider_used,
        tech_affinity_score=round(tech_affinity, 1),
        analysis_steps=analysis_steps,
    )
