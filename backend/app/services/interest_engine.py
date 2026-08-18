"""
TechReel AI — Interest Inference Engine

The core of the system. Uses structured semantic concept relationships
to infer BROADER interests from multiple Reel interactions.

Key principle: Does NOT do simple keyword → keyword matching.
Instead it:
1. Analyzes each reel's semantic signals
2. Maps topics to broader concept domains
3. Combines behavioral signals (watch%, likes, saves, replays)
4. Finds cross-content relationships
5. Infers broader interest profile with confidence

Example of what this does:
  Java + Coding Interview + Software Engineer Lifestyle + Laptop
  → Software Engineering (NOT just Java)
"""
from typing import List, Dict, Any, Tuple
import logging
from collections import defaultdict

from app.models.models import (
    ReelInput, InterestProfile, InterestSignal, InterestNode
)

logger = logging.getLogger(__name__)


# ─────────────────────────────────────────────────────────────────────────────
# Semantic Concept Ontology
# Maps topics → parent domains → interest signals
# This is NOT keyword matching — it's a structured knowledge graph
# ─────────────────────────────────────────────────────────────────────────────

CONCEPT_ONTOLOGY = {
    # Programming languages → Software Engineering
    "java": {
        "domains": ["Software Engineering", "Programming", "Backend Development"],
        "depth_weight": 0.6,
        "career_domain": "Software Engineer",
        "related_concepts": ["object-oriented programming", "backend", "microservices", "spring"],
    },
    "python": {
        "domains": ["Software Engineering", "Programming", "Data Science", "AI/ML"],
        "depth_weight": 0.65,
        "career_domain": "Software Engineer / Data Scientist",
        "related_concepts": ["scripting", "data analysis", "automation", "ML"],
    },
    "javascript": {
        "domains": ["Software Engineering", "Programming", "Frontend Development", "Web Development"],
        "depth_weight": 0.65,
        "career_domain": "Software Engineer / Frontend Engineer",
        "related_concepts": ["web", "react", "node", "frontend"],
    },
    # Interview / Career
    "coding interviews": {
        "domains": ["Software Engineering", "Career Development", "DSA", "Problem Solving"],
        "depth_weight": 0.7,
        "career_domain": "Software Engineer",
        "related_concepts": ["LeetCode", "algorithms", "system design", "FAANG"],
    },
    "career advice": {
        "domains": ["Career Development", "Software Engineering", "Professional Growth"],
        "depth_weight": 0.5,
        "career_domain": "General Tech Career",
        "related_concepts": ["resume", "networking", "interview", "promotion"],
    },
    "software engineering": {
        "domains": ["Software Engineering", "Programming", "System Design", "Career Development"],
        "depth_weight": 0.85,
        "career_domain": "Software Engineer",
        "related_concepts": ["architecture", "design patterns", "scalability", "engineering culture"],
    },
    # Hardware
    "laptop comparison": {
        "domains": ["Hardware", "Developer Tools", "Technology"],
        "depth_weight": 0.5,
        "career_domain": "Developer",
        "related_concepts": ["macbook", "developer setup", "performance", "productivity"],
    },
    "hardware": {
        "domains": ["Hardware", "Technology", "Computer Science"],
        "depth_weight": 0.6,
        "career_domain": "General Tech",
        "related_concepts": ["CPU", "GPU", "memory", "performance"],
    },
    # AI / ML
    "artificial intelligence": {
        "domains": ["AI/ML", "Technology", "Software Engineering", "Data Science"],
        "depth_weight": 0.8,
        "career_domain": "AI Engineer / ML Engineer",
        "related_concepts": ["machine learning", "LLM", "neural networks", "NLP"],
    },
    # Security
    "cybersecurity": {
        "domains": ["Cybersecurity", "Technology", "Software Engineering"],
        "depth_weight": 0.75,
        "career_domain": "Security Engineer",
        "related_concepts": ["hacking", "vulnerabilities", "privacy", "networking"],
    },
    # Entertainment (low tech relevance)
    "gaming": {
        "domains": ["Entertainment", "Gaming"],
        "depth_weight": 0.15,
        "career_domain": None,
        "related_concepts": ["esports", "streaming", "entertainment"],
    },
}

# Domain relationship weights — how closely related two domains are (0-1)
DOMAIN_RELATIONSHIPS = {
    ("Software Engineering", "Programming"): 0.9,
    ("Software Engineering", "Career Development"): 0.8,
    ("Software Engineering", "System Design"): 0.95,
    ("Software Engineering", "Backend Development"): 0.85,
    ("Software Engineering", "Hardware"): 0.55,
    ("Software Engineering", "AI/ML"): 0.75,
    ("Software Engineering", "DSA"): 0.85,
    ("Software Engineering", "Cybersecurity"): 0.65,
    ("Programming", "DSA"): 0.8,
    ("Programming", "Backend Development"): 0.8,
    ("Career Development", "DSA"): 0.7,
    ("Career Development", "Professional Growth"): 0.9,
    ("AI/ML", "Data Science"): 0.85,
    ("Technology", "Hardware"): 0.7,
    ("Entertainment", "Gaming"): 0.9,
    ("Entertainment", "Software Engineering"): 0.1,
}

# Primary interest consolidation — when we see these domain combos, infer this primary interest
INTEREST_CONSOLIDATION = [
    {
        "trigger_domains": {"Software Engineering", "Programming", "Career Development"},
        "primary_interest": "Software Engineering",
        "strength_boost": 0.15,
    },
    {
        "trigger_domains": {"Software Engineering", "DSA"},
        "primary_interest": "Software Engineering",
        "strength_boost": 0.1,
    },
    {
        "trigger_domains": {"Software Engineering", "Hardware", "Career Development"},
        "primary_interest": "Software Engineering & Technology",
        "strength_boost": 0.1,
    },
    {
        "trigger_domains": {"AI/ML", "Software Engineering"},
        "primary_interest": "AI & Software Engineering",
        "strength_boost": 0.1,
    },
    {
        "trigger_domains": {"Cybersecurity", "Software Engineering"},
        "primary_interest": "Security Engineering",
        "strength_boost": 0.1,
    },
    {
        "trigger_domains": {"Entertainment", "Gaming"},
        "primary_interest": "Entertainment & Gaming",
        "strength_boost": 0.0,
    },
]


def compute_engagement_score(reel: ReelInput) -> float:
    """
    Computes a behavioral engagement score from 0-1 based on interaction signals.
    High engagement = student actually cares about this content.
    """
    score = 0.0

    # Watch percentage is the strongest behavioral signal (0-0.4 contribution)
    score += (reel.watch_percentage / 100.0) * 0.40

    # Explicit signals (0-0.6 contribution)
    if reel.liked:
        score += 0.15
    if reel.saved:
        score += 0.20  # saving = strong interest signal
    if reel.shared:
        score += 0.15
    if reel.replayed:
        score += 0.10

    # Skip rate penalty
    score -= reel.skip_rate * 0.15

    return max(0.0, min(1.0, score))


def normalize_topic(topic: str) -> str:
    """Normalize topic string to match ontology keys."""
    return topic.lower().strip()


def get_concept_info(topic: str) -> Dict[str, Any]:
    """Find the best matching concept in the ontology."""
    normalized = normalize_topic(topic)

    # Direct match
    if normalized in CONCEPT_ONTOLOGY:
        return CONCEPT_ONTOLOGY[normalized]

    # Partial match
    for key, info in CONCEPT_ONTOLOGY.items():
        if key in normalized or normalized in key:
            return info

    # Check subtopics across all entries for match
    for key, info in CONCEPT_ONTOLOGY.items():
        related = [r.lower() for r in info.get("related_concepts", [])]
        if any(r in normalized or normalized in r for r in related):
            return info

    # Default: treat as general technology if it has tech signals
    return {
        "domains": ["Technology"],
        "depth_weight": 0.5,
        "career_domain": "General Tech",
        "related_concepts": [],
    }


def infer_interests(reels: List[ReelInput]) -> InterestProfile:
    """
    Main interest inference function.
    
    Multi-signal approach:
    1. Per-reel: Extract semantic concept + behavioral engagement
    2. Cross-reel: Find domain accumulation
    3. Consolidation: Identify primary interest
    4. Graph: Build interest node hierarchy
    """
    if not reels:
        return InterestProfile(
            primary_interest="Unknown",
            primary_strength=0.0,
            secondary_interests=[],
            signals=[],
            confidence=0.0,
            graph_nodes=[],
            graph_edges=[],
        )

    # Step 1: Analyze each reel and accumulate domain scores
    domain_scores: Dict[str, float] = defaultdict(float)
    domain_sources: Dict[str, List[str]] = defaultdict(list)
    topic_engagement: List[Dict] = []
    all_domains_seen: set = set()
    signals: List[InterestSignal] = []

    for reel in reels:
        engagement = compute_engagement_score(reel)
        concept = get_concept_info(reel.topic)
        
        # Weight this reel's domain contribution by engagement × content signals
        content_signal = (
            reel.technology_relevance * 0.3 +
            reel.career_relevance * 0.2 +
            reel.educational_value * 0.2 +
            reel.technical_depth * 0.3
        )
        reel_weight = engagement * 0.6 + content_signal * 0.4

        topic_engagement.append({
            "reel_id": reel.id,
            "topic": reel.topic,
            "domains": concept["domains"],
            "engagement": engagement,
            "reel_weight": reel_weight,
        })

        # Accumulate domain scores
        for domain in concept["domains"]:
            domain_scores[domain] += reel_weight
            domain_sources[domain].append(reel.id)
            all_domains_seen.add(domain)

    # Step 2: Normalize domain scores
    max_score = max(domain_scores.values()) if domain_scores else 1.0
    normalized_domains = {
        domain: score / max_score
        for domain, score in domain_scores.items()
    }

    # Step 3: Find primary interest via consolidation rules
    primary_interest = None
    primary_strength = 0.0
    strength_boost = 0.0

    for rule in INTEREST_CONSOLIDATION:
        trigger = rule["trigger_domains"]
        overlap = trigger.intersection(all_domains_seen)
        # Check if enough of the trigger domains are strongly represented
        trigger_scores = [normalized_domains.get(d, 0.0) for d in trigger]
        avg_trigger_score = sum(trigger_scores) / len(trigger_scores)
        
        if len(overlap) >= max(2, len(trigger) - 1) and avg_trigger_score > 0.3:
            # This rule fires
            candidate_strength = avg_trigger_score + rule["strength_boost"]
            if candidate_strength > primary_strength:
                primary_interest = rule["primary_interest"]
                primary_strength = candidate_strength
                strength_boost = rule["strength_boost"]

    # Fallback: use highest scoring domain
    if not primary_interest:
        primary_domain = max(normalized_domains, key=normalized_domains.get)
        primary_interest = primary_domain
        primary_strength = normalized_domains[primary_domain]

    primary_strength = min(1.0, primary_strength)

    # Step 4: Secondary interests (non-primary domains with significant score)
    secondary_interests = []
    for domain, score in sorted(normalized_domains.items(), key=lambda x: -x[1]):
        if domain not in primary_interest and score > 0.25:
            secondary_interests.append({
                "interest": domain,
                "strength": round(score, 3),
                "source_reels": domain_sources[domain],
            })

    # Step 5: Build interest signals
    # Behavioral signals
    high_engagement_reels = [
        t for t in topic_engagement if t["engagement"] > 0.6
    ]
    if high_engagement_reels:
        topics_str = ", ".join(set(t["topic"] for t in high_engagement_reels))
        signals.append(InterestSignal(
            signal=f"High engagement with: {topics_str}",
            strength=min(1.0, len(high_engagement_reels) / len(reels) + 0.3),
            source_reels=[t["reel_id"] for t in high_engagement_reels],
            evidence="Watch percentage >60% + explicit interactions (likes/saves/replays)",
        ))

    saved_reels = [r for r in reels if r.saved]
    if saved_reels:
        saved_topics = ", ".join(set(r.topic for r in saved_reels))
        signals.append(InterestSignal(
            signal=f"Saved content about: {saved_topics}",
            strength=0.85,
            source_reels=[r.id for r in saved_reels],
            evidence="Saving content is a strong explicit interest signal",
        ))

    # Cross-content signal
    tech_reels = [r for r in reels if r.technology_relevance > 0.6]
    if len(tech_reels) >= 2:
        signals.append(InterestSignal(
            signal=f"Consistent technology interest across {len(tech_reels)} reels",
            strength=min(1.0, 0.5 + len(tech_reels) * 0.1),
            source_reels=[r.id for r in tech_reels],
            evidence="Multiple high-technology-relevance reels indicate broad tech interest",
        ))

    career_reels = [r for r in reels if r.career_relevance > 0.7]
    if len(career_reels) >= 2:
        career_topics = ", ".join(set(r.topic for r in career_reels))
        signals.append(InterestSignal(
            signal=f"Career-oriented pattern: {career_topics}",
            strength=min(1.0, 0.6 + len(career_reels) * 0.1),
            source_reels=[r.id for r in career_reels],
            evidence="Multiple career-relevant reels suggest professional development intent",
        ))

    # Step 6: Compute overall confidence
    confidence = (
        primary_strength * 0.4 +
        min(1.0, len(signals) * 0.15) * 0.3 +
        min(1.0, len(reels) / 8.0) * 0.3
    )
    confidence = min(1.0, confidence)

    # Step 7: Build interest graph nodes
    graph_nodes, graph_edges = build_interest_graph(
        primary_interest=primary_interest,
        primary_strength=primary_strength,
        secondary_interests=secondary_interests,
        topic_engagement=topic_engagement,
        domain_sources=domain_sources,
        reels=reels,
    )

    # Evidence summary
    evidence_summary = (
        f"Based on {len(reels)} Reel interactions, the student shows strong signals of "
        f"interest in {primary_interest}. "
        f"Key evidence: {', '.join(s.signal for s in signals[:3])}."
    )

    behavioral_summary = (
        f"Behavioral analysis: {len(high_engagement_reels)}/{len(reels)} reels with high engagement, "
        f"{len(saved_reels)} saved, {sum(1 for r in reels if r.liked)} liked, "
        f"{sum(1 for r in reels if r.replayed)} replayed."
    )

    return InterestProfile(
        primary_interest=primary_interest,
        primary_strength=round(primary_strength, 3),
        secondary_interests=secondary_interests[:5],
        signals=signals,
        confidence=round(confidence, 3),
        graph_nodes=graph_nodes,
        graph_edges=graph_edges,
        evidence_summary=evidence_summary,
        behavioral_summary=behavioral_summary,
    )


def build_interest_graph(
    primary_interest: str,
    primary_strength: float,
    secondary_interests: List[Dict],
    topic_engagement: List[Dict],
    domain_sources: Dict[str, List[str]],
    reels: List[ReelInput],
) -> Tuple[List[InterestNode], List[Dict[str, str]]]:
    """Build the graph node/edge structure for visualization."""
    nodes = []
    edges = []

    # Root node: primary interest
    root_id = "root"
    nodes.append(InterestNode(
        id=root_id,
        label=primary_interest,
        interest=primary_interest,
        strength=primary_strength,
        parent=None,
        children=[],
        supporting_reels=list(set(
            reel_id
            for te in topic_engagement
            for reel_id in [te["reel_id"]]
        )),
        evidence=[f"Primary interest inferred with {round(primary_strength * 100)}% strength"],
    ))

    # Secondary interest nodes
    for i, sec in enumerate(secondary_interests[:5]):
        node_id = f"sec_{i}"
        nodes.append(InterestNode(
            id=node_id,
            label=sec["interest"],
            interest=sec["interest"],
            strength=sec["strength"],
            parent=root_id,
            children=[],
            supporting_reels=sec.get("source_reels", []),
            evidence=[f"Secondary interest: {round(sec['strength'] * 100)}% strength"],
        ))
        edges.append({"source": root_id, "target": node_id, "label": "supports"})

        # Topic nodes (leaf level) for each secondary
        related_topics = [
            te for te in topic_engagement
            if te.get("reel_id") in sec.get("source_reels", [])
        ]
        for j, te in enumerate(related_topics[:3]):
            topic_node_id = f"topic_{i}_{j}"
            nodes.append(InterestNode(
                id=topic_node_id,
                label=te["topic"],
                interest=te["topic"],
                strength=te["engagement"],
                parent=node_id,
                children=[],
                supporting_reels=[te["reel_id"]],
                evidence=[f"Observed topic with engagement {round(te['engagement'] * 100)}%"],
            ))
            edges.append({"source": node_id, "target": topic_node_id, "label": "observed"})

    return nodes, edges
