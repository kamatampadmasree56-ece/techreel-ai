import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import {
  Award,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  XCircle,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

// ─── Score Bar ────────────────────────────────────────────────────────────────

const ScoreBar: React.FC<{
  label: string;
  value: number;
  max?: number;
  color: string;
  invert?: boolean;
}> = ({ label, value, max = 100, color, invert }) => {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className={`font-mono font-bold ${color}`}>
          {invert ? `-${pct}` : pct}/100
        </span>
      </div>
      <div className="w-full h-2 bg-surface-900 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${
            invert ? 'bg-rose-500' : color.replace('text-', 'bg-').replace('-300', '-500').replace('-400', '-500')
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

// ─── Big Score Badge ──────────────────────────────────────────────────────────

const BigScore: React.FC<{
  label: string;
  value: number;
  color: string;
  bg: string;
  isGood?: boolean;
  isBad?: boolean;
}> = ({ label, value, color, bg, isGood, isBad }) => (
  <div className={`flex flex-col items-center justify-center p-4 rounded-2xl border ${bg} text-center`}>
    <div className={`text-3xl font-black font-mono ${color}`}>{Math.round(value)}</div>
    <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mt-1">{label}</div>
    {isGood && (
      <div className="mt-1.5 text-[10px] font-bold text-emerald-400 flex items-center gap-1">
        <CheckCircle2 className="w-3 h-3" /> ACCEPTED
      </div>
    )}
    {isBad && (
      <div className="mt-1.5 text-[10px] font-bold text-rose-400 flex items-center gap-1">
        <XCircle className="w-3 h-3" /> FILTERED
      </div>
    )}
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────

export const Recommendation: React.FC = () => {
  const { currentAnalysis, setActiveTab } = useStore();
  const [showFormula, setShowFormula] = useState(false);
  const [showEvidence, setShowEvidence] = useState(false);

  const rec = currentAnalysis?.recommendation || {
    title: 'How Software Engineers Think About Scalable Backend Systems',
    description:
      'A deep dive into how senior engineers approach system design — load balancers, databases, caching, and microservices',
    category: 'HLD',
    difficulty: 'Intermediate',
    confidence: 'High',
    match_percentage: 94.2,
    scores: {
      interest_match: 0.94,
      context_match: 0.89,
      technology_relevance: 0.95,
      educational_value: 0.90,
      career_value: 0.86,
      engagement_potential: 0.81,
      hype_penalty: 0.04,
      repetition_penalty: 0.05,
      final_score: 94.2,
      quality_score: 92.0,
      hype_score: 4.0,
      diversity_score: 95.0,
    },
    why_recommended:
      'Your interaction history shows strong signals for Software Engineering. This recommendation addresses system design and backend architecture, which directly aligns with your inferred interest profile.',
    why_not_surface_match:
      "A simple keyword system would only match your most-watched topic (Java). Our system analyzes all your interactions together to find the broader interest they collectively represent.",
    interest_connection:
      "Interest match: 94% with 'Software Engineering'. This content scores 90% on educational value and 86% on career relevance.",
    tags: ['system design', 'scalability', 'backend', 'architecture'],
  };

  const rejected = currentAnalysis?.rejected_candidates || [
    {
      title: '10 AI Tools That Will Get You a Job in 7 Days GUARANTEED 🔥',
      category: 'AI',
      rejection_reason: 'Unrealistic job guarantee',
      hype_score: 85.0,
      hype_patterns_found: ['Unrealistic job guarantee', 'Unrealistic speed claim'],
    },
  ];

  const interest = currentAnalysis?.interest_detected || 'Software Engineering';
  const evidence = currentAnalysis?.evidence || [];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">

      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
            <Award className="w-6 h-6 text-brand-400" />
            <span>Recommended Technology Reel</span>
          </h1>
          <p className="text-sm text-slate-400">
            Recommendation matched to inferred interest:{' '}
            <strong className="text-brand-300">{interest}</strong>
          </p>
        </div>

        <button
          onClick={() => setActiveTab('trap')}
          className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 transition-all flex items-center space-x-1.5"
        >
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <span>Compare with Naive Match</span>
        </button>
      </div>

      {/* ── Big Three Scores ─────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-4">
        <BigScore
          label="RELEVANCE"
          value={rec.scores.interest_match * 100}
          color="text-brand-400"
          bg="bg-brand-500/10 border-brand-500/30"
          isGood
        />
        <BigScore
          label="QUALITY"
          value={rec.scores.quality_score}
          color="text-purple-400"
          bg="bg-purple-500/10 border-purple-500/30"
          isGood
        />
        <BigScore
          label="HYPE"
          value={rec.scores.hype_score}
          color="text-emerald-400"
          bg="bg-emerald-500/10 border-emerald-500/30"
          isGood
        />
      </div>

      {/* ── Hero Recommendation Card ─────────────────────────────── */}
      <div className="glass-panel p-8 rounded-3xl space-y-6 bg-gradient-to-br from-surface-800 via-surface-800 to-surface-700 border-brand-500/30 shadow-glow-brand relative overflow-hidden">

        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-brand-500/20 border border-brand-500/40 text-brand-300">
              Category: {rec.category}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-purple-500/20 border border-purple-500/40 text-purple-300">
              Difficulty: {rec.difficulty}
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <div className="text-right">
              <div className="text-[10px] text-slate-400 font-mono">MATCH SCORE</div>
              <div className="text-2xl font-extrabold text-brand-400 font-mono">
                {rec.match_percentage.toFixed(1)}%
              </div>
            </div>
            <div className={`px-3 py-1 rounded-xl border text-xs font-bold font-mono ${
              rec.confidence === 'High'
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                : rec.confidence === 'Medium'
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-rose-500/20 border-rose-500/40 text-rose-300'
            }`}>
              {rec.confidence.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Title & Description */}
        <div className="space-y-3 pt-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
            "{rec.title}"
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
            {rec.description}
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {rec.tags.map((tag, idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-white/5 border border-white/10 text-slate-300"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* WHY THIS REEL */}
        <div className="p-4 rounded-2xl bg-surface-900/80 border border-white/10 space-y-3 text-xs">
          <div className="font-bold text-brand-300 flex items-center space-x-1.5 text-sm">
            <Sparkles className="w-4 h-4 text-brand-400" />
            <span>WHY THIS RECOMMENDATION?</span>
          </div>

          {/* Signals matched */}
          {evidence.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">
                Signals matched:
              </div>
              {evidence.slice(0, 3).map((ev, i) => (
                <div key={i} className="flex items-start gap-2 text-slate-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{ev}</span>
                </div>
              ))}
            </div>
          )}

          <p className="text-slate-300 leading-relaxed">{rec.why_recommended}</p>

          <div className="pt-2 border-t border-white/5 text-slate-400 italic text-[11px]">
            {rec.why_not_surface_match}
          </div>
        </div>

        {/* Expand: Evidence + Scoring Formula */}
        <div className="space-y-2">
          <button
            onClick={() => setShowEvidence(!showEvidence)}
            className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-center justify-between text-xs font-semibold text-slate-200"
          >
            <span className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Score Breakdown — All Factors</span>
            </span>
            {showEvidence ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showEvidence && (
            <div className="p-5 rounded-2xl bg-surface-900/90 border border-brand-500/20 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <ScoreBar label="Interest Match (30%)" value={rec.scores.interest_match} max={1} color="text-brand-400" />
                <ScoreBar label="Context Match (20%)" value={rec.scores.context_match} max={1} color="text-cyan-400" />
                <ScoreBar label="Educational Value (15%)" value={rec.scores.educational_value} max={1} color="text-purple-400" />
                <ScoreBar label="Career Value (10%)" value={rec.scores.career_value} max={1} color="text-emerald-400" />
                <ScoreBar label="Tech Relevance (15%)" value={rec.scores.technology_relevance} max={1} color="text-blue-400" />
                <ScoreBar label="Engagement Potential (10%)" value={rec.scores.engagement_potential} max={1} color="text-indigo-400" />
              </div>
              <div className="grid sm:grid-cols-2 gap-4 border-t border-white/5 pt-4">
                <ScoreBar label="Hype Penalty (−)" value={rec.scores.hype_penalty} max={1} color="text-rose-400" invert />
                <ScoreBar label="Repetition Penalty (−)" value={rec.scores.repetition_penalty} max={1} color="text-amber-400" invert />
              </div>
              <div className="text-xs text-slate-400 border-t border-white/5 pt-3">
                {rec.interest_connection}
              </div>
            </div>
          )}

          {/* Scoring Formula */}
          <button
            onClick={() => setShowFormula(!showFormula)}
            className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-center justify-between text-xs font-semibold text-slate-200"
          >
            <span className="flex items-center space-x-2">
              <Award className="w-4 h-4 text-brand-400" />
              <span>Recommendation Scoring Formula</span>
            </span>
            {showFormula ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showFormula && (
            <div className="p-5 rounded-2xl bg-surface-900/90 border border-brand-500/20 space-y-3">
              <div className="font-mono text-xs text-slate-300 space-y-1 leading-relaxed">
                <div className="text-brand-300 font-bold mb-3">Final Score =</div>
                <div className="pl-4 space-y-1">
                  <div><span className="text-brand-400 font-bold">30%</span> × Interest Relevance</div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span className="text-cyan-400 font-bold">+ 20%</span> × Context Match
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span className="text-purple-400 font-bold">+ 15%</span> × Educational Value
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span className="text-blue-400 font-bold">+ 15%</span> × Tech Relevance
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span className="text-emerald-400 font-bold">+ 10%</span> × Career Value
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span className="text-indigo-400 font-bold">+ 10%</span> × Engagement Potential
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span className="text-rose-400 font-bold">− 20%</span> × Hype Penalty
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span className="text-amber-400 font-bold">− 10%</span> × Repetition Penalty
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-white/10 text-slate-400">
                  Hype score ≥ 70/100 → candidate <strong className="text-rose-400">REJECTED</strong> before scoring.
                  Quality content + low hype = highest final score.
                </div>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* ── Hype Filter ──────────────────────────────────────────── */}
      <div className="glass-panel p-6 rounded-2xl space-y-4 border-rose-500/20">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            <span>HYPE FILTER — Candidates Rejected</span>
          </h3>
          <span className="text-xs font-mono text-rose-400 font-bold">
            {rejected.length} Candidate(s) Filtered Out
          </span>
        </div>

        {/* Comparison: accepted vs rejected */}
        <div className="grid sm:grid-cols-2 gap-4 text-xs">
          {/* Accepted */}
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
            <div className="flex items-center gap-2 font-bold text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>ACCEPTED</span>
            </div>
            <div className="text-white font-semibold leading-snug">"{rec.title.slice(0, 60)}..."</div>
            <div className="flex items-center gap-4 text-emerald-300 font-mono">
              <span>Relevance: {Math.round(rec.scores.interest_match * 100)}</span>
              <span>Quality: {Math.round(rec.scores.quality_score)}</span>
              <span>Hype: {Math.round(rec.scores.hype_score)}</span>
            </div>
          </div>

          {/* Rejected */}
          {rejected.slice(0, 1).map((rej, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-2">
              <div className="flex items-center gap-2 font-bold text-rose-400">
                <XCircle className="w-4 h-4" />
                <span>REJECTED — Hype Score: {rej.hype_score}/100</span>
              </div>
              <div className="text-white font-semibold leading-snug">"{rej.title.slice(0, 60)}..."</div>
              <div className="text-rose-300">
                Reason: <strong>{rej.rejection_reason}</strong>
              </div>
              {rej.hype_patterns_found?.length > 0 && (
                <div className="text-rose-400 text-[10px]">
                  Patterns: {rej.hype_patterns_found.join(' · ')}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Remaining rejected */}
        {rejected.length > 1 && (
          <div className="space-y-2 pt-2 border-t border-white/5">
            {rejected.slice(1).map((rej, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-rose-950/10 border border-rose-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                  <span className="text-white font-medium">"{rej.title.slice(0, 60)}..."</span>
                </div>
                <div className="flex items-center gap-3 pl-6 sm:pl-0">
                  <span className="text-rose-300">{rej.rejection_reason}</span>
                  <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-mono font-bold">
                    {rej.hype_score}/100
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
