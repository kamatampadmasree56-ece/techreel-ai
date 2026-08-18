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
  Sliders
} from 'lucide-react';

export const Recommendation: React.FC = () => {
  const { currentAnalysis, setActiveTab } = useStore();
  const [showWhyDetails, setShowWhyDetails] = useState(false);

  const rec = currentAnalysis?.recommendation || {
    title: "How Software Engineers Think About Scalable Backend Systems",
    description: "A deep dive into how senior engineers approach system design — load balancers, databases, caching, and microservices",
    category: "HLD",
    difficulty: "Intermediate",
    confidence: "High",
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
    why_recommended: "Your interaction history shows strong signals for Software Engineering. This recommendation addresses system design and backend architecture, which directly aligns with your inferred interest profile.",
    why_not_surface_match: "A simple keyword system would only match your most-watched topic (Java). Our system analyzes all your interactions together to find the broader interest they collectively represent.",
    interest_connection: "Interest match: 94% with 'Software Engineering'. This content scores 90% on educational value and 86% on career relevance.",
    tags: ["system design", "scalability", "backend", "architecture"],
  };

  const rejected = currentAnalysis?.rejected_candidates || [
    {
      title: "10 AI Tools That Will Get You a Job in 7 Days GUARANTEED 🔥",
      category: "AI",
      rejection_reason: "Unrealistic career guarantee",
      hype_score: 85.0,
      hype_patterns_found: ["Unrealistic job guarantee", "Unrealistic speed claim"],
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
            <Award className="w-6 h-6 text-brand-400" />
            <span>Recommended Technology Reel</span>
          </h1>
          <p className="text-sm text-slate-400">
            Intelligent recommendation matched to inferred interest: <strong className="text-brand-300">{currentAnalysis?.interest_detected || 'Software Engineering'}</strong>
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

      {/* Hero Recommendation Card */}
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
              <div className="text-2xl font-extrabold text-brand-400 font-mono">{rec.match_percentage}%</div>
            </div>
            <div className="px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold font-mono">
              CONFIDENCE: {rec.confidence.toUpperCase()}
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
        <div className="flex flex-wrap gap-2 pt-1">
          {rec.tags.map((tag, idx) => (
            <span key={idx} className="px-2.5 py-1 rounded-lg text-xs font-mono bg-white/5 border border-white/10 text-slate-300">
              #{tag}
            </span>
          ))}
        </div>

        {/* Why this recommendation callout */}
        <div className="p-4 rounded-2xl bg-surface-900/80 border border-white/10 space-y-2 text-xs">
          <div className="font-bold text-brand-300 flex items-center space-x-1.5">
            <Sparkles className="w-4 h-4 text-brand-400" />
            <span>WHY THIS RECOMMENDATION:</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            {rec.why_recommended}
          </p>
        </div>

        {/* Expandable Why Details Button */}
        <div className="pt-2">
          <button
            onClick={() => setShowWhyDetails(!showWhyDetails)}
            className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-center justify-between text-xs font-semibold text-slate-200"
          >
            <span className="flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-brand-400" />
              <span>Recommendation Explainability & Score Breakdown</span>
            </span>
            {showWhyDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Expandable Score Breakdown Panel */}
        {showWhyDetails && (
          <div className="p-5 rounded-2xl bg-surface-900/90 border border-brand-500/20 space-y-5 text-xs">
            
            <h4 className="font-bold text-white text-sm border-b border-white/10 pb-2">
              Factor Weighting Breakdown
            </h4>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              
              <div className="p-3 rounded-xl bg-surface-800 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-mono">Interest Match</span>
                <div className="text-lg font-bold text-brand-300 font-mono">
                  {Math.round(rec.scores.interest_match * 100)} / 100
                </div>
              </div>

              <div className="p-3 rounded-xl bg-surface-800 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-mono">Context Match</span>
                <div className="text-lg font-bold text-cyan-300 font-mono">
                  {Math.round(rec.scores.context_match * 100)} / 100
                </div>
              </div>

              <div className="p-3 rounded-xl bg-surface-800 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-mono">Educational Value</span>
                <div className="text-lg font-bold text-purple-300 font-mono">
                  {Math.round(rec.scores.educational_value * 100)} / 100
                </div>
              </div>

              <div className="p-3 rounded-xl bg-surface-800 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-mono">Career Value</span>
                <div className="text-lg font-bold text-emerald-300 font-mono">
                  {Math.round(rec.scores.career_value * 100)} / 100
                </div>
              </div>

              <div className="p-3 rounded-xl bg-surface-800 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-mono">Hype Penalty</span>
                <div className="text-lg font-bold text-rose-400 font-mono">
                  -{Math.round(rec.scores.hype_penalty * 100)}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-surface-800 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-mono">Repetition Penalty</span>
                <div className="text-lg font-bold text-amber-400 font-mono">
                  -{Math.round(rec.scores.repetition_penalty * 100)}
                </div>
              </div>

            </div>

            <div className="pt-2 text-slate-400 leading-normal border-t border-white/5">
              {rec.interest_connection}
            </div>

          </div>
        )}

      </div>

      {/* Hype Filter Display Section */}
      <div className="glass-panel p-6 rounded-2xl space-y-4 border-rose-500/20">
        
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            <span>HYPE FILTER — Low-Quality Candidates Rejected</span>
          </h3>
          <span className="text-xs font-mono text-rose-400 font-bold">
            {rejected.length} Candidate(s) Filtered Out
          </span>
        </div>

        <div className="space-y-3">
          {rejected.map((rej, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="font-bold text-white flex items-center space-x-2">
                  <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                  <span>"{rej.title}"</span>
                </div>
                <div className="text-slate-400 pl-6">
                  Reason: <strong className="text-rose-300">{rej.rejection_reason}</strong> ({rej.hype_patterns_found?.join(', ')})
                </div>
              </div>

              <div className="self-start sm:self-center px-3 py-1 rounded-lg bg-rose-500/20 text-rose-300 font-mono font-bold whitespace-nowrap">
                Hype Score: {rej.hype_score}/100
              </div>
            </div>
          ))}
        </div>

      </div>

    </div>
  );
};
