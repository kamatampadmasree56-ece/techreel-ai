export interface Reel {
  id: string;
  title: string;
  description: string;
  topic: string;
  subtopics: string[];
  context: string;
  category: string;
  intent: string;
  sentiment: string;
  technical_depth: number;
  career_relevance: number;
  technology_relevance: number;
  educational_value: number;
  duration_seconds: number;
  watch_percentage: number;
  liked: boolean;
  saved: boolean;
  shared: boolean;
  replayed: boolean;
  skip_rate: number;
  creator_category: string;
}

export interface InterestSignal {
  signal: string;
  strength: number;
  source_reels: string[];
  evidence: string;
}

export interface InterestNodeData {
  id: string;
  label: string;
  interest: string;
  strength: number;
  parent?: string;
  children: string[];
  supporting_reels: string[];
  evidence: string[];
}

export interface SecondaryInterest {
  interest: string;
  strength: number;
  source_reels: string[];
}

export interface InterestProfile {
  primary_interest: string;
  primary_strength: number;
  secondary_interests: SecondaryInterest[];
  signals: InterestSignal[];
  confidence: number;
  graph_nodes: InterestNodeData[];
  graph_edges: { source: string; target: string; label: string }[];
  evidence_summary: string;
  behavioral_summary: string;
}

export interface RecommendationScores {
  interest_match: number;
  context_match: number;
  technology_relevance: number;
  educational_value: number;
  career_value: number;
  engagement_potential: number;
  hype_penalty: number;
  repetition_penalty: number;
  final_score: number;
  quality_score: number;
  hype_score: number;
  diversity_score: number;
}

export interface RejectedCandidate {
  title: string;
  category: string;
  rejection_reason: string;
  hype_score: number;
  hype_patterns_found: string[];
}

export interface RecommendedReel {
  title: string;
  description: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  confidence: 'High' | 'Medium' | 'Low';
  match_percentage: number;
  scores: RecommendationScores;
  why_recommended: string;
  why_not_surface_match: string;
  interest_connection: string;
  tags: string[];
}

export interface AnalysisResult {
  student_id: string;
  reels_analyzed: number;
  interest_profile: InterestProfile;
  recommendation: RecommendedReel;
  current_reel_reference: string;
  interest_detected: string;
  evidence: string[];
  avoided_recommendations: string[];
  rejected_candidates: RejectedCandidate[];
  naive_recommendation: string;
  ai_provider_used: string;
  tech_affinity_score: number;
  analysis_steps: string[];
}

export interface TrapDemoResult {
  trap_reels: Reel[];
  naive_recommendation: string;
  ai_result: AnalysisResult;
  trap_explanation: string;
}
