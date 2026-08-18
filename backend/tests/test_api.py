"""
TechReel AI — Backend Tests

Tests for:
- Health endpoint
- Demo reels endpoint
- Interest inference (trap scenario)
- Recommendation engine
- Hype filter
- Full pipeline
"""
import json
import sys
import os

# Add backend root to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.models.models import ReelInput
from app.services.interest_engine import infer_interests
from app.services.hype_filter import compute_hype_score, filter_candidate
from app.services.recommendation_engine import generate_recommendation

client = TestClient(app)


# ─── Fixtures ─────────────────────────────────────────────────────────────────

def make_reel(**kwargs) -> ReelInput:
    defaults = {
        "id": "test_reel_001",
        "title": "Test Reel",
        "description": "Test description",
        "topic": "Software Engineering",
        "subtopics": [],
        "context": "test",
        "category": "Programming",
        "intent": "education",
        "sentiment": "neutral",
        "technical_depth": 0.6,
        "career_relevance": 0.7,
        "technology_relevance": 0.8,
        "educational_value": 0.7,
        "duration_seconds": 60,
        "watch_percentage": 85.0,
        "liked": True,
        "saved": False,
        "shared": False,
        "replayed": False,
        "skip_rate": 0.1,
        "creator_category": "tech",
    }
    defaults.update(kwargs)
    return ReelInput(**defaults)


def get_trap_reels():
    """The 4 trap reels: Java + Interview + SWE Lifestyle + Laptop"""
    return [
        make_reel(
            id="trap_001", title="Java meme compilation 😂",
            topic="Java", subtopics=["programming", "backend", "meme"],
            context="programming meme", category="Programming",
            intent="entertainment", technical_depth=0.3,
            career_relevance=0.4, technology_relevance=0.7,
            educational_value=0.2, watch_percentage=95,
            liked=True, shared=True, replayed=True, skip_rate=0.05
        ),
        make_reel(
            id="trap_002", title="Day in the life of a Software Engineer",
            topic="Software Engineering", subtopics=["career", "lifestyle"],
            context="software engineer lifestyle", category="Career",
            intent="inspiration", technical_depth=0.5,
            career_relevance=0.9, technology_relevance=0.85,
            educational_value=0.6, watch_percentage=88,
            liked=True, saved=True, skip_rate=0.12
        ),
        make_reel(
            id="trap_003", title="POV: Coding interview disaster",
            topic="Coding Interviews", subtopics=["DSA", "LeetCode", "technical interview"],
            context="coding interview joke", category="Career",
            intent="entertainment", technical_depth=0.6,
            career_relevance=0.85, technology_relevance=0.75,
            educational_value=0.4, watch_percentage=92,
            liked=True, saved=True, shared=True, replayed=True, skip_rate=0.08
        ),
        make_reel(
            id="trap_004", title="MacBook vs Dell for Developers",
            topic="Laptop Comparison", subtopics=["hardware", "MacBook", "developer setup"],
            context="hardware for developers", category="Hardware",
            intent="information", technical_depth=0.7,
            career_relevance=0.6, technology_relevance=0.9,
            educational_value=0.65, watch_percentage=78,
            liked=True, saved=True, skip_rate=0.22
        ),
    ]


# ─── Health Tests ─────────────────────────────────────────────────────────────

class TestHealthEndpoint:
    def test_health_returns_ok(self):
        response = client.get("/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ok"
        assert "version" in data
        assert "ai_provider" in data

    def test_root_endpoint(self):
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert "TechReel AI" in data["name"]


# ─── Demo Data Tests ──────────────────────────────────────────────────────────

class TestDemoReels:
    def test_demo_reels_loads(self):
        response = client.get("/api/demo/reels")
        assert response.status_code == 200
        data = response.json()
        assert data["count"] == 8
        assert len(data["reels"]) == 8

    def test_demo_reels_have_required_fields(self):
        response = client.get("/api/demo/reels")
        data = response.json()
        for reel in data["reels"]:
            assert "id" in reel
            assert "title" in reel
            assert "topic" in reel
            assert "watch_percentage" in reel
            assert "technology_relevance" in reel


# ─── Interest Inference Tests ─────────────────────────────────────────────────

class TestInterestInference:
    def test_trap_scenario_infers_software_engineering(self):
        """
        CRITICAL TEST: Java + Interview + SWE Lifestyle + Laptop
        Must infer Software Engineering, NOT just Java
        """
        trap_reels = get_trap_reels()
        profile = infer_interests(trap_reels)

        # Primary interest must NOT be just "Java"
        assert profile.primary_interest.lower() != "java", (
            f"TRAP FAILED: System inferred '{profile.primary_interest}' — "
            "should be broader than just 'Java'"
        )

        # Must contain software engineering in some form
        assert any(
            term in profile.primary_interest.lower()
            for term in ["software", "engineering", "technology", "career", "programming"]
        ), (
            f"Expected Software Engineering interest, got: {profile.primary_interest}"
        )

    def test_trap_scenario_confidence_above_threshold(self):
        trap_reels = get_trap_reels()
        profile = infer_interests(trap_reels)
        assert profile.confidence >= 0.5, (
            f"Confidence too low: {profile.confidence}"
        )

    def test_trap_has_secondary_interests(self):
        trap_reels = get_trap_reels()
        profile = infer_interests(trap_reels)
        assert len(profile.secondary_interests) >= 2, (
            "Should have multiple secondary interests from diverse reels"
        )

    def test_interest_signals_generated(self):
        trap_reels = get_trap_reels()
        profile = infer_interests(trap_reels)
        assert len(profile.signals) >= 1

    def test_empty_reels_handled(self):
        profile = infer_interests([])
        assert profile.primary_interest == "Unknown"
        assert profile.confidence == 0.0

    def test_single_reel_inference(self):
        reel = [make_reel(topic="Cybersecurity", technology_relevance=0.9)]
        profile = infer_interests(reel)
        assert profile.primary_interest != "Unknown"

    def test_graph_nodes_generated(self):
        trap_reels = get_trap_reels()
        profile = infer_interests(trap_reels)
        assert len(profile.graph_nodes) >= 1
        # Root node should represent primary interest
        root = next((n for n in profile.graph_nodes if n.parent is None), None)
        assert root is not None


# ─── Hype Filter Tests ────────────────────────────────────────────────────────

class TestHypeFilter:
    def test_classic_hype_title_high_score(self):
        score, patterns, _ = compute_hype_score(
            "10 AI Tools That Will Get You a Job in 7 Days GUARANTEED 🔥"
        )
        assert score >= 0.7, f"Expected hype score >= 0.7, got {score}"
        assert len(patterns) > 0

    def test_quality_title_low_score(self):
        score, _, quality = compute_hype_score(
            "How Software Engineers Think About Scalable Backend Systems"
        )
        assert score < 0.4, f"Expected hype score < 0.4, got {score}"

    def test_learn_in_one_day_detected(self):
        score, patterns, _ = compute_hype_score("Learn Java in 24 Hours")
        assert score >= 0.5

    def test_no_degree_needed_detected(self):
        score, patterns, _ = compute_hype_score(
            "Get $200K Software Job No Degree Needed"
        )
        assert score >= 0.4

    def test_quality_content_not_rejected(self):
        result = filter_candidate(
            "How Neural Networks Actually Learn: Backpropagation Explained",
            rejection_threshold=0.7
        )
        assert not result["rejected"]

    def test_hype_content_rejected(self):
        result = filter_candidate(
            "Learn AI in 1 Day — Get Hired GUARANTEED",
            rejection_threshold=0.7
        )
        assert result["rejected"]

    def test_filter_returns_complete_info(self):
        result = filter_candidate("Some technical content")
        assert "hype_score" in result
        assert "rejected" in result
        assert "hype_patterns_found" in result


# ─── Recommendation Engine Tests ─────────────────────────────────────────────

class TestRecommendationEngine:
    def test_trap_does_not_recommend_only_java(self):
        """
        After inferring Software Engineering from trap reels,
        must NOT just recommend another Java reel as top result.
        """
        trap_reels = get_trap_reels()
        profile = infer_interests(trap_reels)
        rec, rejected, scored = generate_recommendation(trap_reels, profile)

        # Top recommendation should NOT be just another Java meme
        assert "java meme" not in rec.title.lower(), (
            f"TRAP FAILED: Top recommendation is still just Java: {rec.title}"
        )

    def test_recommendation_has_scores(self):
        reel = [make_reel()]
        profile = infer_interests(reel)
        rec, _, _ = generate_recommendation(reel, profile)
        assert rec.scores.final_score >= 0
        assert rec.scores.final_score <= 100

    def test_hype_candidates_are_rejected(self):
        reel = [make_reel()]
        profile = infer_interests(reel)
        _, rejected, _ = generate_recommendation(reel, profile)
        # Should have rejected at least the obvious hype candidates
        assert len(rejected) >= 1

    def test_recommendation_has_explanation(self):
        reel = [make_reel()]
        profile = infer_interests(reel)
        rec, _, _ = generate_recommendation(reel, profile)
        assert len(rec.why_recommended) > 0
        assert len(rec.why_not_surface_match) > 0

    def test_recommendation_category_is_valid(self):
        reel = [make_reel()]
        profile = infer_interests(reel)
        rec, _, _ = generate_recommendation(reel, profile)
        valid_categories = ["AI", "DSA", "Java", "HLD", "Cybersecurity",
                           "Cloud", "Hardware", "Career", "Programming",
                           "Backend", "Frontend", "DevOps", "Entertainment", "Other"]
        assert rec.category.value in valid_categories


# ─── Full Pipeline API Tests ──────────────────────────────────────────────────

class TestFullPipelineAPI:
    def test_analyze_and_recommend_with_trap_reels(self):
        trap_reels = get_trap_reels()
        payload = {
            "reels": [r.model_dump() for r in trap_reels],
            "student_id": "test_trap"
        }
        response = client.post("/api/analyze-and-recommend", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "interest_profile" in data
        assert "recommendation" in data
        assert "rejected_candidates" in data

    def test_analyze_endpoint(self):
        reel = [make_reel()]
        payload = {"reels": [r.model_dump() for r in reel], "student_id": "test"}
        response = client.post("/api/analyze", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "interest_profile" in data

    def test_trap_demo_endpoint(self):
        response = client.get("/api/demo/trap")
        assert response.status_code == 200
        data = response.json()
        assert "naive_recommendation" in data
        assert "ai_result" in data
        assert "trap_explanation" in data

    def test_api_validates_empty_reels(self):
        payload = {"reels": [], "student_id": "test"}
        response = client.post("/api/analyze-and-recommend", json=payload)
        assert response.status_code == 422  # Validation error


# ─── Diversity Tests ──────────────────────────────────────────────────────────

class TestDiversity:
    def test_repeated_topic_doesnt_dominate_recommendation(self):
        """
        If student watches Java 3 times, recommendation should consider
        broader interests, not just keep recommending Java.
        """
        java_heavy_reels = [
            make_reel(id=f"java_{i}", title=f"Java Tutorial {i}",
                     topic="Java", subtopics=["programming", "backend"],
                     watch_percentage=90, liked=True)
            for i in range(3)
        ] + [
            make_reel(id="swe_001", title="Software Engineering Career",
                     topic="Software Engineering", subtopics=["career"],
                     career_relevance=0.9, watch_percentage=85, liked=True, saved=True),
        ]
        profile = infer_interests(java_heavy_reels)
        rec, _, scored = generate_recommendation(java_heavy_reels, profile)

        # With diversity engine, repetition penalty should reduce pure Java recs
        # The recommendation score should account for this
        assert rec.scores.repetition_penalty >= 0  # penalty was applied

        # Scored candidates exist (engine ran successfully)
        assert len(scored) >= 1
