"""
TechReel AI — Hype / Quality Filter

Detects low-quality, misleading, or clickbait recommendation candidates.
Uses pattern matching on common hype tropes WITHOUT being a simple keyword filter
(it scores patterns and combines them into a hype probability).
"""
from typing import List, Tuple
import re
import logging

logger = logging.getLogger(__name__)


# Hype patterns with individual weights
HYPE_PATTERNS = [
    # Unrealistic speed claims
    (r"\bin\s+\d+\s+(day|hour|minute|week)s?\b", 0.7, "Unrealistic speed claim"),
    (r"\blearn\s+.+\s+in\s+\d+", 0.65, "Unrealistic learning speed claim"),
    (r"\bmaster\s+.+\s+in\s+\d+", 0.65, "Unrealistic mastery claim"),
    (r"\bbecome\s+.+\s+in\s+\d+", 0.6, "Unrealistic transformation claim"),

    # Job/salary guarantees
    (r"\bguaranteed?\s+job\b", 0.85, "Unrealistic job guarantee"),
    (r"\bget\s+hired\s+(in|within)\s+\d+", 0.8, "Unrealistic hiring timeline"),
    (r"\b\$\d{3,}[kK]\b.*\bjob\b|\bjob\b.*\b\$\d{3,}[kK]\b", 0.6, "Salary-job clickbait"),
    (r"\bno\s+(degree|experience|coding)\s+needed\b", 0.5, "Misleading prerequisite claim"),
    (r"\bwithout\s+(experience|degree|coding|background)\b", 0.45, "Misleading experience claim"),

    # AI hype
    (r"\b(chatgpt|ai)\s+will\s+(replace|destroy|kill)\b", 0.7, "AI replacement hype"),
    (r"\bai\s+tools?\s+(that\s+will|to)\s+get\s+you\s+a\s+job\b", 0.85, "AI job hype"),
    (r"\b(crazy|insane|mindblowing)\s+ai\b|\bai\s+(tricks|hacks|secrets)\b", 0.6, "AI clickbait"),

    # Get rich / passive income
    (r"\bpassive\s+income\b", 0.55, "Passive income hype"),
    (r"\bget\s+rich\b", 0.8, "Get rich hype"),
    (r"\bmake\s+\$\d+\s+(a\s+day|per\s+day|daily)\b", 0.75, "Unrealistic income claim"),
    (r"\bside\s+hustle.*\$\d{3,}\b", 0.5, "Hustle culture hype"),

    # Clickbait superlatives
    (r"\b(top|best)\s+\d{2,}\s+(ai|tools|apps|secrets|hacks|tricks)\b", 0.5, "Listicle clickbait"),
    (r"\bsecrets?\s+(they|nobody)\s+(won.t|don.t)\s+tell\b", 0.7, "Conspiracy hype"),
    (r"\bchange\s+your\s+life\b", 0.45, "Life change hype"),

    # Unrealistic claims
    (r"\bnever\s+code\s+again\b", 0.75, "Misleading no-code hype"),
    (r"\bdo\s+it\s+for\s+you\b.*\bai\b|\bai\b.*\bdo\s+it\s+for\s+you\b", 0.6, "AI replaces work hype"),
    (r"\binstant(ly)?\b.{0,20}\b(success|results?|job|hire)\b", 0.7, "Instant results hype"),
]

# Anti-patterns — signals of quality content (reduce hype score)
QUALITY_PATTERNS = [
    (r"\bhow\s+.+\s+actually\s+work", 0.3, "Explains reality"),
    (r"\bdeep\s+dive\b", 0.2, "In-depth content"),
    (r"\bfundamentals?\b", 0.25, "Covers fundamentals"),
    (r"\barchitecture\b", 0.2, "System/architecture content"),
    (r"\bexplained\b", 0.15, "Educational explanation"),
    (r"\bunderstand\b", 0.15, "Conceptual understanding"),
    (r"\b(interview|resume)\s+prep(aration)?\b", 0.1, "Practical interview prep"),
    (r"\bcase\s+study\b", 0.2, "Case study content"),
    (r"\bcomparison\b", 0.1, "Comparative analysis"),
]


def compute_hype_score(title: str, description: str = "") -> Tuple[float, List[str], List[str]]:
    """
    Returns (hype_score 0-1, detected_patterns, quality_signals).
    hype_score near 1 = very hype/clickbait, near 0 = quality content.
    """
    text = f"{title} {description}".lower()
    
    hype_score = 0.0
    detected_patterns = []
    quality_signals = []

    # Calculate raw hype score (max 1.0, not additive — take max contribution + diminishing returns)
    hype_hits = []
    for pattern, weight, label in HYPE_PATTERNS:
        if re.search(pattern, text, re.IGNORECASE):
            hype_hits.append((weight, label))
            detected_patterns.append(label)

    if hype_hits:
        hype_hits.sort(reverse=True)
        # Diminishing returns: first match full weight, subsequent at 50%
        hype_score = hype_hits[0][0]
        for weight, _ in hype_hits[1:]:
            hype_score = min(1.0, hype_score + weight * 0.5)

    # Apply quality discount
    quality_discount = 0.0
    for pattern, discount, label in QUALITY_PATTERNS:
        if re.search(pattern, text, re.IGNORECASE):
            quality_discount += discount
            quality_signals.append(label)

    hype_score = max(0.0, hype_score - quality_discount)

    # Normalize to 0-1
    hype_score = min(1.0, hype_score)

    return hype_score, detected_patterns, quality_signals


def filter_candidate(title: str, description: str = "", rejection_threshold: float = 0.7) -> dict:
    """
    Returns filter result dict with rejection decision and metadata.
    """
    hype_score, patterns, quality_signals = compute_hype_score(title, description)
    rejected = hype_score >= rejection_threshold

    return {
        "title": title,
        "hype_score": hype_score,
        "hype_score_display": round(hype_score * 100),
        "rejected": rejected,
        "rejection_reason": patterns[0] if patterns and rejected else None,
        "hype_patterns_found": patterns,
        "quality_signals": quality_signals,
    }


def get_hype_label(hype_score: float) -> str:
    if hype_score >= 0.7:
        return "High Hype / Rejected"
    elif hype_score >= 0.4:
        return "Moderate Hype / Warning"
    else:
        return "Quality Content / Accepted"
