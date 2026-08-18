import React from 'react';
import { useStore } from '../store/useStore';
import {
  Brain,
  Sparkles,
  Play,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  ChevronDown,
  Layers,
  Target,
  Zap,
} from 'lucide-react';

const PIPELINE_STEPS = [
  { label: 'Reels Watched', color: 'text-blue-400', bg: 'bg-blue-500/15 border-blue-500/30' },
  { label: 'Behavioral Signals', color: 'text-cyan-400', bg: 'bg-cyan-500/15 border-cyan-500/30' },
  { label: 'Underlying Interest', color: 'text-purple-400', bg: 'bg-purple-500/15 border-purple-500/30' },
  { label: 'Hype Filter', color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30' },
  { label: 'Useful Tech Reel', color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30' },
  { label: 'Explainable Reason', color: 'text-brand-400', bg: 'bg-brand-500/15 border-brand-500/30' },
];

export const Landing: React.FC = () => {
  const { runTrapDemo, startJudgeDemo, setActiveTab } = useStore();

  return (
    <div className="space-y-20 pb-20">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative pt-14 pb-4 text-center max-w-4xl mx-auto space-y-8 overflow-hidden">

        {/* Ambient glow */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-brand-500/10 blur-[100px] rounded-full pointer-events-none" />

        {/* Badge */}
        <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-300 text-xs font-mono">
          <Sparkles className="w-3.5 h-3.5 text-brand-400 animate-pulse" />
          <span>PromptWars AI Recommendation Agent</span>
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-7xl font-black text-white tracking-tight leading-none uppercase">
          Make Your<br />
          <span className="text-gradient">Scrolling</span><br />
          Smarter.
        </h1>

        {/* Supporting text */}
        <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
          TechReel AI learns what you <strong className="text-white">actually care about</strong> — then turns that interest into{' '}
          <strong className="text-brand-300">useful technology content.</strong>
        </p>

        {/* Core principle callout */}
        <div className="max-w-xl mx-auto glass-panel rounded-2xl p-5 border-brand-500/20 text-left space-y-2">
          <div className="flex items-center space-x-2 text-brand-400 text-xs font-mono font-semibold uppercase tracking-wider">
            <Target className="w-4 h-4" />
            <span>The Core Principle</span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed italic font-medium">
            "Don't recommend what the student watched. Understand <span className="text-white not-italic">WHY</span> they watched it."
          </p>
        </div>

        {/* Primary CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">

          <button
            id="cta-try-ai"
            onClick={() => setActiveTab('selector')}
            className="flex items-center space-x-2 px-7 py-4 rounded-xl font-bold text-white bg-brand-gradient hover:opacity-90 transition-all shadow-glow-brand hover:scale-105 text-sm"
          >
            <Brain className="w-5 h-5" />
            <span>TRY THE AI</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            id="cta-beat-trap"
            onClick={() => runTrapDemo()}
            className="flex items-center space-x-2 px-7 py-4 rounded-xl font-bold text-amber-300 bg-amber-500/15 border border-amber-500/40 hover:bg-amber-500/25 transition-all hover:scale-105 text-sm"
          >
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <span>BEAT THE TRAP</span>
          </button>

          <button
            id="cta-judge-demo"
            onClick={() => startJudgeDemo()}
            className="flex items-center space-x-2 px-6 py-4 rounded-xl font-semibold text-purple-200 bg-purple-500/15 border border-purple-500/40 hover:bg-purple-500/25 transition-all hover:scale-105 text-sm"
          >
            <Play className="w-4 h-4 text-purple-400 fill-current" />
            <span>30s JUDGE DEMO</span>
          </button>

        </div>

        {/* Scroll hint */}
        <div className="flex flex-col items-center pt-4 space-y-1 text-slate-600 text-xs animate-bounce">
          <span>scroll to learn more</span>
          <ChevronDown className="w-4 h-4" />
        </div>
      </section>

      {/* ── Pipeline Flow ─────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-white">The Winning Flow</h2>
          <p className="text-sm text-slate-400">
            Every recommendation traces a clear semantic reasoning chain
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 flex-wrap">
          {PIPELINE_STEPS.map((step, idx) => (
            <React.Fragment key={idx}>
              <div className={`px-4 py-2.5 rounded-xl border text-xs font-mono font-bold ${step.bg} ${step.color} whitespace-nowrap`}>
                {step.label}
              </div>
              {idx < PIPELINE_STEPS.length - 1 && (
                <ArrowRight className="w-4 h-4 text-slate-600 flex-shrink-0 hidden sm:block" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Trap Teaser */}
        <div className="glass-panel rounded-2xl p-5 border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center gap-5 max-w-4xl mx-auto">
          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-amber-400" />
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
              The Built-In Trap
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Student watches: Java meme + Coding interview joke + SWE lifestyle + Laptop comparison.
              A naive system recommends <strong className="text-rose-400">"Another Java Reel" ❌</strong>.
              TechReel AI infers <strong className="text-emerald-400">Software Engineering & Technology ✅</strong> and recommends System Design fundamentals.
            </p>
          </div>
          <button
            onClick={() => runTrapDemo()}
            className="flex-shrink-0 flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-500/40 hover:bg-amber-500/25 transition-all whitespace-nowrap"
          >
            <Zap className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>Run Demo</span>
          </button>
        </div>
      </section>

      {/* ── KPI Stats ─────────────────────────────────────────── */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
        {[
          { value: '8', label: 'Demo Reels Analyzed', color: 'text-white' },
          { value: '87%', label: 'Tech Affinity Score', color: 'text-brand-400' },
          { value: 'Soft. Eng.', label: 'Inferred Top Interest', color: 'text-purple-400' },
          { value: '92%', label: 'AI Confidence', color: 'text-emerald-400' },
        ].map((stat, i) => (
          <div key={i} className="glass-panel p-5 rounded-2xl text-center space-y-1">
            <div className={`text-2xl sm:text-3xl font-extrabold ${stat.color}`}>{stat.value}</div>
            <div className="text-[11px] text-slate-400 font-medium uppercase tracking-wider leading-snug">{stat.label}</div>
          </div>
        ))}
      </section>

      {/* ── How It Works ──────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-white">Multi-Signal Inference Pipeline</h2>
          <p className="text-sm text-slate-400">
            Three layers of intelligence work together — semantics, behavior, and quality filtering
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">

          <div className="glass-panel p-6 rounded-2xl space-y-3 relative overflow-hidden group hover:border-blue-500/30 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">1. Interaction Signals</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Analyzes watch percentage, likes, saves, replays, and skip rates alongside topic metadata. High engagement = strong interest signal.
            </p>
            <div className="text-[10px] font-mono text-blue-400 bg-blue-500/10 rounded-lg px-3 py-2">
              watch_% × 0.40 + liked × 0.15 + saved × 0.20 + shared × 0.15
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl space-y-3 relative overflow-hidden group hover:border-purple-500/30 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Brain className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">2. Semantic Inference</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Maps topics to a structured concept ontology, not keywords. Java + Coding Interview + Lifestyle + Laptop → <strong className="text-white">Software Engineering</strong>.
            </p>
            <div className="text-[10px] font-mono text-purple-400 bg-purple-500/10 rounded-lg px-3 py-2">
              NOT keyword → keyword. Domain clustering → broader interest.
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl space-y-3 relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">3. Hype-Filtered Output</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Scores candidates using an 8-factor formula. Rejects clickbait like <em>"Learn Java in 24 Hours — $180K Salary!"</em> (Hype Score: 94/100).
            </p>
            <div className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 rounded-lg px-3 py-2">
              Hype &gt; 70/100 → REJECTED. Only quality survives.
            </div>
          </div>
        </div>

        <div className="text-center pt-2">
          <button
            onClick={() => setActiveTab('selector')}
            className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-xl font-bold text-white bg-brand-gradient hover:opacity-90 transition-all shadow-glow-brand hover:scale-105 text-sm"
          >
            <Brain className="w-5 h-5" />
            <span>TRY THE AI — SELECT YOUR REELS</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

    </div>
  );
};
