import React from 'react';
import { useStore } from '../store/useStore';
import { 
  Sparkles, 
  Brain, 
  Activity, 
  ArrowRight,
  Target
} from 'lucide-react';

export const InterestProfile: React.FC = () => {
  const { currentAnalysis, setActiveTab } = useStore();

  const profile = currentAnalysis?.interest_profile || {
    primary_interest: 'Software Engineering',
    primary_strength: 0.92,
    secondary_interests: [
      { interest: 'Programming', strength: 0.85, source_reels: ['reel_001'] },
      { interest: 'Developer Careers', strength: 0.80, source_reels: ['reel_002', 'reel_008'] },
      { interest: 'Hardware', strength: 0.65, source_reels: ['reel_004'] },
      { interest: 'Artificial Intelligence', strength: 0.60, source_reels: ['reel_006'] },
    ],
    signals: [
      { signal: 'Repeated high-engagement programming interactions', strength: 0.9, source_reels: ['reel_001', 'reel_003'], evidence: 'Watch % >90% + saves & shares' },
      { signal: 'Career-oriented content focus', strength: 0.85, source_reels: ['reel_002', 'reel_008'], evidence: 'Saved daily routine & salary offer stories' },
      { signal: 'Developer setup & hardware interest', strength: 0.70, source_reels: ['reel_004'], evidence: 'MacBook vs XPS comparison watch completion 78%' },
    ],
    confidence: 0.92,
    evidence_summary: 'Based on 8 Reel interactions, the student shows strong signals of interest in Software Engineering across programming, career, and hardware domains.',
    behavioral_summary: 'Behavioral analysis: 6/8 reels with high engagement (>70%), 4 saved, 6 liked, 2 replayed.',
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-purple-400" />
            <span>Inferred Student Interest Profile</span>
          </h1>
          <p className="text-sm text-slate-400">
            Multi-signal AI synthesis combining content signals, behavior, and cross-content relationships.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('graph')}
          className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 transition-all shadow-glow-accent flex items-center space-x-2"
        >
          <span>Explore Interest Graph</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Main Grid: Primary vs Secondary */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Primary Interest Highlight Card */}
        <div className="glass-panel p-6 rounded-2xl space-y-6 bg-gradient-to-br from-surface-800 to-surface-700/80 border-purple-500/30 shadow-glow-accent relative overflow-hidden">
          
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-purple-500/20 border border-purple-500/30 text-purple-300">
              Primary Inferred Interest
            </span>
            <span className="text-xs font-mono text-emerald-400 font-bold">
              {Math.round(profile.confidence * 100)}% Confidence
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              {profile.primary_interest}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Synthesized from cross-content signals across Java, coding interviews, engineering lifestyle, and hardware.
            </p>
          </div>

          {/* Strength Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Interest Strength</span>
              <span className="text-purple-300 font-bold">{Math.round(profile.primary_strength * 100)}%</span>
            </div>
            <div className="w-full h-2.5 bg-surface-900 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-brand-400 rounded-full"
                style={{ width: `${profile.primary_strength * 100}%` }}
              />
            </div>
          </div>

          {/* Behavioral summary */}
          <div className="pt-4 border-t border-white/10 space-y-1 text-xs text-slate-300">
            <div className="font-semibold text-purple-300 flex items-center space-x-1.5">
              <Activity className="w-3.5 h-3.5" />
              <span>Behavioral Summary</span>
            </div>
            <p className="text-slate-400 leading-normal">
              {profile.behavioral_summary}
            </p>
          </div>

        </div>

        {/* Secondary Interests Strength Bars */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-5">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <Target className="w-4 h-4 text-brand-400" />
            <span>Secondary Inferred Interests</span>
          </h3>

          <div className="space-y-4">
            {profile.secondary_interests.map((sec, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-200">{sec.interest}</span>
                  <span className="font-mono text-brand-400 font-bold">{Math.round(sec.strength * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-surface-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand-400 rounded-full transition-all duration-500"
                    style={{ width: `${sec.strength * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-white/10 text-xs text-slate-400 leading-relaxed">
            {profile.evidence_summary}
          </div>

        </div>

      </div>

      {/* WHY WE THINK THIS Section */}
      <div className="glass-panel p-6 rounded-2xl space-y-4 border-brand-500/20">
        <h3 className="text-base font-bold text-white flex items-center space-x-2">
          <Brain className="w-5 h-5 text-brand-400" />
          <span>WHY WE THINK THIS — Detected Interest Signals & Evidence</span>
        </h3>

        <div className="grid md:grid-cols-3 gap-4">
          {profile.signals.map((sig, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-surface-800/80 border border-white/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand-300">Signal #{idx + 1}</span>
                <span className="text-[10px] font-mono text-emerald-400 font-bold">
                  Strength: {Math.round(sig.strength * 100)}%
                </span>
              </div>
              <h4 className="text-sm font-semibold text-white leading-snug">{sig.signal}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{sig.evidence}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
