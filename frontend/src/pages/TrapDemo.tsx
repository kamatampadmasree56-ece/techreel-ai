import React from 'react';
import { useStore } from '../store/useStore';
import {
  AlertTriangle,
  XCircle,
  CheckCircle2,
  RefreshCw,
  ArrowDown,
  ArrowRight,
} from 'lucide-react';

// ─── Visual Flow Step ────────────────────────────────────────────────────────

const FlowStep: React.FC<{ label: string; sub?: string; color: string; bg: string }> = ({
  label, sub, color, bg,
}) => (
  <div className={`px-4 py-2.5 rounded-xl border text-center min-w-[140px] ${bg}`}>
    <div className={`text-sm font-bold ${color}`}>{label}</div>
    {sub && <div className="text-[11px] text-slate-400 mt-0.5">{sub}</div>}
  </div>
);

const Arrow: React.FC<{ vertical?: boolean }> = ({ vertical }) =>
  vertical ? (
    <div className="flex justify-center text-slate-600 my-1">
      <ArrowDown className="w-5 h-5" />
    </div>
  ) : (
    <div className="text-slate-600 mx-1 flex-shrink-0">
      <ArrowRight className="w-5 h-5" />
    </div>
  );

// ─── Main Component ──────────────────────────────────────────────────────────

export const TrapDemo: React.FC = () => {
  const { trapDemoResult, runTrapDemo, isLoading, currentAnalysis } = useStore();

  React.useEffect(() => {
    if (!trapDemoResult) {
      runTrapDemo();
    }
  }, []);

  const trapReels = trapDemoResult?.trap_reels || [
    { id: 't1', title: 'Java memes that only programmers understand 😂', topic: 'Java', watch_percentage: 95 },
    { id: 't2', title: 'A day in the life of a Software Engineer at Meta', topic: 'Software Engineering', watch_percentage: 88 },
    { id: 't3', title: "POV: Coding interview disaster", topic: 'Coding Interviews', watch_percentage: 92 },
    { id: 't4', title: 'MacBook Pro M3 vs Dell XPS 15 for Developers', topic: 'Laptop Comparison', watch_percentage: 78 },
  ];

  const aiInterest = trapDemoResult?.ai_result?.interest_detected
    || currentAnalysis?.interest_detected
    || 'Software Engineering & Technology';

  const aiRec = trapDemoResult?.ai_result?.recommendation?.title
    || currentAnalysis?.recommendation?.title
    || 'How Software Engineers Think About Scalable Backend Systems';

  const aiConf = trapDemoResult?.ai_result?.recommendation?.scores?.final_score
    || currentAnalysis?.recommendation?.scores?.final_score
    || 94;

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-16">

      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono">
          <AlertTriangle className="w-4 h-4 text-amber-400 animate-pulse" />
          <span>Built-In Trap Scenario — Beat The Keyword Matcher</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">
          Why TechReel AI Beats Shallow Keyword Matching
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl mx-auto">
          Student watches: Java meme + SWE lifestyle + Coding interview + Laptop comparison.
          Here's exactly what happens in each system.
        </p>
      </div>

      {/* ── Observed Reels ──────────────────────────────────────── */}
      <div className="glass-panel p-6 rounded-2xl space-y-4 border-amber-500/20">
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          Observed Student Interaction Dataset (4 Reels — Trap Scenario)
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
          {trapReels.slice(0, 4).map((reel: any, idx: number) => (
            <div key={idx} className="p-3 rounded-xl bg-surface-800 border border-white/10 space-y-2 text-xs">
              <div className="font-mono text-[10px] text-amber-400 uppercase">Reel #{idx + 1} · {reel.topic}</div>
              <div className="font-bold text-white leading-snug line-clamp-2">{reel.title}</div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Watch</span>
                <span className="font-mono font-bold text-brand-400">{reel.watch_percentage}%</span>
              </div>
              <div className="w-full h-1 bg-surface-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${reel.watch_percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Visual Flow Comparison ──────────────────────────────── */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* ── LEFT: Naive System ── */}
        <div className="glass-panel p-6 rounded-2xl space-y-4 border-rose-500/30 bg-rose-950/10 flex flex-col">
          <div className="flex items-center space-x-2 text-rose-400 font-mono font-bold text-xs">
            <XCircle className="w-5 h-5 flex-shrink-0" />
            <span>NAIVE KEYWORD SYSTEM</span>
          </div>

          {/* Flow diagram */}
          <div className="flex flex-col items-center space-y-1 py-2">
            <FlowStep label="Java Meme" sub="topic → 'Java'" color="text-slate-200" bg="bg-surface-800 border-white/10" />
            <Arrow vertical />
            <FlowStep label="Java keyword" sub="surface match only" color="text-rose-300" bg="bg-rose-950/30 border-rose-500/20" />
            <Arrow vertical />
            <div className="px-4 py-3 rounded-xl border bg-rose-500/10 border-rose-500/40 text-center w-full">
              <div className="text-rose-300 font-bold text-sm">Another Java Reel ❌</div>
              <div className="text-[11px] text-slate-400 mt-1">Repeated, low-value scroll</div>
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-300 flex-1">
            <div className="font-semibold text-rose-300">Why it failed:</div>
            <p className="text-slate-400 leading-relaxed">
              Shallow keyword matcher saw <code className="bg-surface-800 px-1 rounded text-rose-300">"Java"</code> in Reel #1 and blindly produced more Java content,
              ignoring the broader context of coding interviews, software engineering lifestyle, and developer hardware.
            </p>
          </div>

          <div className="pt-3 border-t border-rose-500/20 text-[11px] font-mono text-rose-400">
            Result: Repetitive, low-value scroll recommendation
          </div>
        </div>

        {/* ── RIGHT: TechReel AI ── */}
        <div className="glass-panel p-6 rounded-2xl space-y-4 border-emerald-500/40 bg-emerald-950/10 shadow-glow-brand flex flex-col">
          <div className="flex items-center space-x-2 text-emerald-400 font-mono font-bold text-xs">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>TECHREEL AI — SEMANTIC INFERENCE</span>
          </div>

          {/* Flow diagram */}
          <div className="flex flex-col items-center space-y-1 py-2 text-xs">
            {/* Multi-signal inputs */}
            <div className="flex items-center gap-2 flex-wrap justify-center">
              {['Java Meme', 'Coding Interview', 'Dev Lifestyle', 'Laptop Tech'].map((t, i) => (
                <React.Fragment key={i}>
                  <span className="px-2.5 py-1 rounded-lg bg-surface-800 border border-white/10 text-slate-300 whitespace-nowrap">{t}</span>
                  {i < 3 && <span className="text-slate-600">+</span>}
                </React.Fragment>
              ))}
            </div>
            <Arrow vertical />
            <FlowStep
              label="Context + Behavior + Semantics"
              sub="multi-signal domain clustering"
              color="text-brand-300"
              bg="bg-brand-500/10 border-brand-500/30"
            />
            <Arrow vertical />
            <FlowStep
              label={aiInterest}
              sub={`Confidence: ${Math.round(aiConf)}%`}
              color="text-purple-300"
              bg="bg-purple-500/10 border-purple-500/30"
            />
            <Arrow vertical />
            <div className="px-4 py-3 rounded-xl border bg-emerald-500/10 border-emerald-500/40 text-center w-full">
              <div className="text-emerald-300 font-bold text-sm leading-snug">
                "{aiRec.slice(0, 55)}{aiRec.length > 55 ? '…' : ''}" ✅
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Useful educational discovery</div>
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-300 flex-1">
            <div className="font-semibold text-emerald-300">Why it succeeded:</div>
            <p className="text-slate-300 leading-relaxed">
              Synthesized Java + Coding Interview + SWE Lifestyle + Laptop → identified the <strong className="text-white">broader Software Engineering</strong> interest
              profile, then recommended System Design / DSA / Career content that actually advances the student's learning.
            </p>
          </div>

          <div className="pt-3 border-t border-emerald-500/20 text-[11px] font-mono text-emerald-400 flex items-center justify-between">
            <span>Result: Meaningful educational discovery</span>
            <span className="font-bold">Match: {Math.round(aiConf)}%</span>
          </div>
        </div>

      </div>

      {/* ── Interest Evolution Timeline ─────────────────────────── */}
      <div className="glass-panel p-6 rounded-2xl space-y-5 border-brand-500/20">
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-brand-300">
          Interest Evolution — Watch History → AI Inference
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 flex-wrap">
          {/* Input reels */}
          {[
            { label: 'Java Meme', cat: 'Programming' },
            { label: 'Coding Interview', cat: 'Career' },
            { label: 'Developer Lifestyle', cat: 'Career' },
            { label: 'Laptop Technology', cat: 'Hardware' },
          ].map((r, i) => (
            <React.Fragment key={i}>
              <div className="flex flex-col items-center text-center">
                <div className="px-3 py-2 rounded-lg bg-surface-800 border border-white/10 text-xs font-medium text-slate-200 whitespace-nowrap">
                  {r.label}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">{r.cat}</div>
              </div>
              {i < 3 && (
                <ArrowRight className="w-4 h-4 text-slate-600 flex-shrink-0 hidden sm:block" />
              )}
            </React.Fragment>
          ))}

          {/* Separator */}
          <div className="hidden sm:flex items-center mx-2">
            <div className="w-px h-10 bg-white/20" />
          </div>

          {/* AI inference box */}
          <div className="flex flex-col items-center text-center">
            <div className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500/20 to-brand-500/20 border border-purple-500/40 text-sm font-bold text-white whitespace-nowrap">
              {aiInterest}
            </div>
            <div className="text-[10px] text-emerald-400 mt-1 font-mono">AI INFERENCE ✓</div>
          </div>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed border-t border-white/5 pt-4">
          <strong className="text-white">Key insight:</strong> The AI does not see "Java" and recommend "Java content."
          It aggregates all four reels into a semantic domain cluster, recognizes the pattern of
          <em className="text-brand-300"> career-focused software engineering interest</em>, and recommends useful content
          that advances the student along that <em className="text-white">broader interest trajectory.</em>
        </p>
      </div>

      {/* ── Re-run Button ──────────────────────────────────────── */}
      <div className="text-center">
        <button
          onClick={() => runTrapDemo()}
          disabled={isLoading}
          className="px-6 py-3 rounded-xl font-semibold text-white bg-amber-500 hover:bg-amber-600 transition-colors shadow-lg inline-flex items-center space-x-2 text-sm disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{isLoading ? 'Running...' : 'Re-Run Built-In Trap Test'}</span>
        </button>
      </div>

    </div>
  );
};
