import React from 'react';
import { useStore } from '../store/useStore';
import { 
  AlertTriangle, 
  XCircle, 
  CheckCircle2, 
  RefreshCw
} from 'lucide-react';

export const TrapDemo: React.FC = () => {
  const { trapDemoResult, runTrapDemo, isLoading } = useStore();

  React.useEffect(() => {
    if (!trapDemoResult) {
      runTrapDemo();
    }
  }, []);

  const trapReels = trapDemoResult?.trap_reels || [
    { title: "Java memes that only programmers understand 😂", topic: "Java", watch_percentage: 95 },
    { title: "A day in the life of a Software Engineer at Meta", topic: "Software Engineering", watch_percentage: 88 },
    { title: "POV: Coding interview disaster", topic: "Coding Interviews", watch_percentage: 92 },
    { title: "MacBook Pro M3 vs Dell XPS 15 for Developers", topic: "Laptop Comparison", watch_percentage: 78 },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono">
          <AlertTriangle className="w-4 h-4 text-amber-400 animate-pulse" />
          <span>Built-In Trap Scenario Demonstration</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">
          Why TechReel AI Beats Shallow Keyword Matching
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl mx-auto">
          Student watches: Java meme + SWE lifestyle + Coding interview + Laptop comparison.
        </p>
      </div>

      {/* Observed History Reel Pill Grid */}
      <div className="glass-panel p-6 rounded-2xl space-y-3 border-amber-500/20">
        <div className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          Observed Student Interaction Dataset (4 Reels):
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
          {trapReels.map((reel, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-surface-800 border border-white/10 space-y-1 text-xs">
              <div className="font-mono text-[10px] text-brand-400">Reel #{idx + 1} ({reel.topic})</div>
              <div className="font-bold text-white line-clamp-2">{reel.title}</div>
              <div className="text-[10px] text-slate-400 font-mono">Watch: {reel.watch_percentage}%</div>
            </div>
          ))}
        </div>
      </div>

      {/* Side-by-Side Comparison Card */}
      <div className="grid md:grid-cols-2 gap-6">
        
        {/* Left: Naive Keyword Recommendation (FAILED) */}
        <div className="glass-panel p-6 rounded-2xl space-y-4 border-rose-500/30 bg-rose-950/10 relative overflow-hidden flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-rose-400 font-mono font-bold text-xs">
              <XCircle className="w-5 h-5 flex-shrink-0" />
              <span>NAIVE KEYWORD SYSTEM</span>
            </div>

            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 space-y-2">
              <div className="text-xs text-rose-300 font-mono uppercase">Output Recommendation</div>
              <div className="text-lg font-bold text-white">
                "Another Generic Java Reel" ❌
              </div>
              <div className="text-xs text-rose-300">
                Category: Java | Topic: Java
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="font-semibold text-rose-300">Why it failed:</div>
              <p className="text-slate-400 leading-relaxed">
                Shallow keyword matcher saw "Java" in Reel #1 and blindly produced more Java content, ignoring the broader context of coding interviews, software engineering lifestyle, and developer hardware.
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-rose-500/20 text-[11px] font-mono text-rose-400">
            Result: Repetitive, low-value scroll recommendation
          </div>
        </div>

        {/* Right: TechReel AI Inferred Recommendation (SUCCESS) */}
        <div className="glass-panel p-6 rounded-2xl space-y-4 border-emerald-500/40 bg-emerald-950/10 shadow-glow-brand relative overflow-hidden flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-emerald-400 font-mono font-bold text-xs">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              <span>TECHREEL AI INFERENCE</span>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
              <div className="text-xs text-emerald-300 font-mono uppercase">Inferred Interest</div>
              <div className="text-lg font-extrabold text-white">
                Software Engineering & Architecture ✅
              </div>
              <div className="text-xs text-emerald-300">
                Recommended: HLD / System Design / DSA
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="font-semibold text-emerald-300">Why it succeeded:</div>
              <p className="text-slate-300 leading-relaxed">
                Synthesized Java + Coding Interview + SWE Lifestyle + Laptop into a broader Software Engineering interest profile, then recommended System Design fundamentals to advance the student's learning!
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-emerald-500/20 text-[11px] font-mono text-emerald-400 flex items-center justify-between">
            <span>Result: Meaningful educational discovery</span>
            <span className="font-bold">Match: 94%</span>
          </div>
        </div>

      </div>

      {/* Action Button */}
      <div className="text-center">
        <button
          onClick={() => runTrapDemo()}
          disabled={isLoading}
          className="px-6 py-3 rounded-xl font-semibold text-white bg-amber-500 hover:bg-amber-600 transition-colors shadow-lg inline-flex items-center space-x-2 text-xs"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Re-Run Built-In Trap Test</span>
        </button>
      </div>

    </div>
  );
};
