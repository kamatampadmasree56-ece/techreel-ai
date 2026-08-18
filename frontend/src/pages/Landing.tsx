import React from 'react';
import { useStore } from '../store/useStore';
import { 
  Brain, 
  Sparkles, 
  Play, 
  ArrowRight, 
  Layers, 
  ShieldCheck, 
  Target,
  AlertTriangle
} from 'lucide-react';

export const Landing: React.FC = () => {
  const { runAnalysis, runTrapDemo, startJudgeDemo } = useStore();

  return (
    <div className="space-y-16 pb-16">
      
      {/* Hero Section */}
      <section className="relative pt-12 pb-8 overflow-hidden text-center max-w-4xl mx-auto space-y-8">
        
        {/* Badge */}
        <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-300 text-xs font-mono">
          <Sparkles className="w-3.5 h-3.5 text-brand-400 animate-pulse" />
          <span>Hackathon Master AI Recommendation Agent</span>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
          Turn your scrolling habits into <br />
          <span className="text-gradient">meaningful technology discovery.</span>
        </h1>

        {/* Subtitle / Core Quote */}
        <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
          TechReel AI infers a student's <strong className="text-white">broader underlying interests</strong> from topic, context, and behavior — moving far beyond simple keyword matching.
        </p>

        {/* Core Narrative Callout Box */}
        <div className="glass-panel rounded-2xl p-6 border-brand-500/20 max-w-2xl mx-auto text-left space-y-3 bg-surface-800/80 shadow-glow-brand">
          <div className="flex items-center space-x-2 text-brand-400 text-xs font-mono font-semibold uppercase tracking-wider">
            <Target className="w-4 h-4" />
            <span>The AI Advantage</span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed italic">
            "We don't ask what the student watched. We ask what their behavior tells us about what they care about."
          </p>
          <div className="text-xs text-slate-400 pt-1 flex items-center justify-between border-t border-white/5">
            <span>Goal: Make existing scrolling more useful</span>
            <span className="text-brand-300 font-mono">Not keyword matching</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          
          <button
            onClick={() => runAnalysis()}
            className="flex items-center space-x-2 px-6 py-3.5 rounded-xl font-semibold text-white bg-brand-gradient hover:opacity-90 transition-all shadow-glow-brand hover:scale-105"
          >
            <Brain className="w-5 h-5" />
            <span>Start AI Analysis</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>

          <button
            onClick={() => runTrapDemo()}
            className="flex items-center space-x-2 px-6 py-3.5 rounded-xl font-semibold text-amber-300 bg-amber-500/15 border border-amber-500/40 hover:bg-amber-500/25 transition-all hover:scale-105"
          >
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <span>Run Built-In Trap</span>
          </button>

          <button
            onClick={() => startJudgeDemo()}
            className="flex items-center space-x-2 px-6 py-3.5 rounded-xl font-semibold text-purple-200 bg-purple-500/15 border border-purple-500/40 hover:bg-purple-500/25 transition-all hover:scale-105"
          >
            <Play className="w-5 h-5 text-purple-400 fill-current" />
            <span>30s Judge Presentation</span>
          </button>

        </div>

      </section>

      {/* Key Metrics Overview */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
        <div className="glass-panel p-5 rounded-2xl text-center space-y-1">
          <div className="text-3xl font-extrabold text-white">8</div>
          <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Demo Reels Analyzed</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl text-center space-y-1">
          <div className="text-3xl font-extrabold text-brand-400">87%</div>
          <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Tech Affinity</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl text-center space-y-1">
          <div className="text-3xl font-extrabold text-purple-400">Software Eng.</div>
          <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Inferred Top Interest</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl text-center space-y-1">
          <div className="text-3xl font-extrabold text-emerald-400">92%</div>
          <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">AI Confidence</div>
        </div>
      </section>

      {/* How It Works Pipeline Cards */}
      <section className="max-w-5xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-white">Multi-Signal Inference Pipeline</h2>
          <p className="text-sm text-slate-400">How TechReel AI transforms short-form scrolls into structured interest graphs</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          
          <div className="glass-panel p-6 rounded-2xl space-y-3 relative overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">1. Interaction Signals</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Analyzes watch percentage, likes, saves, replays, and skip rates alongside topic metadata.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl space-y-3 relative overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Brain className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">2. Semantic Inference</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Maps topics to parent concept domains to infer broader interests (e.g. Java + Laptop → Software Engineering).
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl space-y-3 relative overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">3. Hype-Filtered Output</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Scores candidates using an 8-factor formula while rejecting clickbait ("Learn in 1 day") content.
            </p>
          </div>

        </div>
      </section>

    </div>
  );
};
