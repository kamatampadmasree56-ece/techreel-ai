import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import {
  Heart,
  Bookmark,
  Share2,
  RotateCcw,
  Clock,
  Brain,
  CheckCircle2,
  Play,
  Eye,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Zap,
} from 'lucide-react';
import type { Reel } from '../types';

// ─── Engagement signal colors ───────────────────────────────────────────────

const watchColor = (pct: number) =>
  pct >= 85 ? 'bg-emerald-500' : pct >= 60 ? 'bg-brand-500' : 'bg-amber-500';

const CATEGORY_COLORS: Record<string, string> = {
  Programming: 'text-blue-300 bg-blue-500/15 border-blue-500/30',
  Career: 'text-purple-300 bg-purple-500/15 border-purple-500/30',
  Hardware: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
  AI: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
  Cybersecurity: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
  Entertainment: 'text-slate-300 bg-slate-500/15 border-slate-500/30',
};

const catColor = (cat: string) =>
  CATEGORY_COLORS[cat] || 'text-brand-300 bg-brand-500/15 border-brand-500/30';

// ─── Reel Card ───────────────────────────────────────────────────────────────

interface ReelCardProps {
  reel: Reel;
  selected: boolean;
  index: number;
  onToggle: (id: string) => void;
}

const ReelCard: React.FC<ReelCardProps> = ({ reel, selected, index, onToggle }) => (
  <div
    id={`reel-card-${reel.id}`}
    onClick={() => onToggle(reel.id)}
    className={`relative cursor-pointer rounded-2xl p-5 space-y-4 transition-all duration-200 border ${
      selected
        ? 'bg-brand-500/10 border-brand-500/50 shadow-glow-brand scale-[1.01]'
        : 'glass-panel border-white/8 hover:border-white/20 hover:bg-white/5'
    }`}
  >
    {/* Selection indicator */}
    <div className={`absolute top-3 right-3 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
      selected ? 'bg-brand-500 border-brand-500' : 'border-slate-600'
    }`}>
      {selected && <CheckCircle2 className="w-4 h-4 text-white" />}
    </div>

    {/* Header */}
    <div className="flex items-start gap-3 pr-8">
      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-surface-700 border border-white/10 flex items-center justify-center text-xs font-bold text-slate-400 font-mono">
        {index + 1}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase border ${catColor(reel.category)}`}>
            {reel.category}
          </span>
          <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
            <Clock className="w-3 h-3" />{reel.duration_seconds}s
          </span>
        </div>
        <h3 className="text-sm font-bold text-white leading-snug line-clamp-2">{reel.title}</h3>
      </div>
    </div>

    {/* Description */}
    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{reel.description}</p>

    {/* Watch % bar */}
    <div className="space-y-1">
      <div className="flex justify-between text-[11px]">
        <span className="text-slate-400 flex items-center gap-1">
          <Eye className="w-3 h-3" />Watch Completion
        </span>
        <span className="font-mono font-bold text-brand-400">{reel.watch_percentage}%</span>
      </div>
      <div className="w-full h-1.5 bg-surface-900 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${watchColor(reel.watch_percentage)}`}
          style={{ width: `${reel.watch_percentage}%` }}
        />
      </div>
    </div>

    {/* Engagement signals */}
    <div className="flex items-center justify-between pt-2 border-t border-white/5">
      <div className="flex items-center gap-3">
        <span className={`flex items-center gap-1 text-xs ${reel.liked ? 'text-rose-400 font-bold' : 'text-slate-600'}`}>
          <Heart className={`w-3.5 h-3.5 ${reel.liked ? 'fill-rose-400' : ''}`} />
        </span>
        <span className={`flex items-center gap-1 text-xs ${reel.saved ? 'text-amber-400 font-bold' : 'text-slate-600'}`}>
          <Bookmark className={`w-3.5 h-3.5 ${reel.saved ? 'fill-amber-400' : ''}`} />
        </span>
        <span className={`flex items-center gap-1 text-xs ${reel.shared ? 'text-cyan-400' : 'text-slate-600'}`}>
          <Share2 className="w-3.5 h-3.5" />
        </span>
        {reel.replayed && (
          <span className="flex items-center gap-1 text-xs text-purple-400">
            <RotateCcw className="w-3.5 h-3.5" />
          </span>
        )}
      </div>
      <span className="text-[10px] font-mono text-slate-500">{reel.context}</span>
    </div>

    {/* Selected overlay label */}
    {selected && (
      <div className="absolute bottom-3 right-3 text-[10px] font-mono font-bold text-brand-400 flex items-center gap-1">
        <Play className="w-3 h-3 fill-current" />
        WATCHING
      </div>
    )}
  </div>
);

// ─── Main Component ──────────────────────────────────────────────────────────

export const ReelSelector: React.FC = () => {
  const {
    reels,
    selectedReels,
    toggleReelSelection,
    selectAllReels,
    clearReelSelection,
    loadDemoData,
    runAnalysis,
    runTrapDemo,
    isLoading,
  } = useStore();

  const [showTrapHint, setShowTrapHint] = useState(false);

  useEffect(() => {
    if (!reels || reels.length === 0) {
      loadDemoData();
    }
    // Show trap hint after 2s
    const t = setTimeout(() => setShowTrapHint(true), 2000);
    return () => clearTimeout(t);
  }, []);

  const selCount = selectedReels.length;

  const handleAnalyze = () => {
    const toAnalyze = selCount > 0
      ? reels.filter(r => selectedReels.includes(r.id))
      : reels;
    runAnalysis(toAnalyze);
  };

  // Check if selected set matches trap scenario
  const TRAP_IDS = new Set(['reel_001', 'reel_002', 'reel_003', 'reel_004',
    'se_001', 'se_002', 'se_003', 'se_004',
    'trap_001', 'trap_002', 'trap_003', 'trap_004']);
  const anyTrapSelected = selectedReels.some(id => TRAP_IDS.has(id));

  return (
    <div className="space-y-8 pb-16">

      {/* ── Page Header ─────────────────────────────────────────── */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Play className="w-6 h-6 text-brand-400 fill-brand-400" />
              Reel Interest Analyzer
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Select the Reels you've "watched" — or load the built-in trap scenario — then run AI analysis.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={clearReelSelection}
              className="px-3 py-2 rounded-lg text-xs font-medium text-slate-300 bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
            >
              Clear All
            </button>
            <button
              onClick={selectAllReels}
              className="px-3 py-2 rounded-lg text-xs font-medium text-slate-300 bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
            >
              Select All ({reels.length})
            </button>
          </div>
        </div>

        {/* Selection counter + action bar */}
        <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-400" />
              <span className="text-slate-300">
                <strong className="text-white">{selCount > 0 ? selCount : reels.length}</strong>
                {' '}reel{(selCount !== 1) ? 's' : ''} selected for analysis
              </span>
            </div>
            {selCount === 0 && reels.length > 0 && (
              <span className="text-xs text-slate-500 italic">(all will be used when none selected)</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Trap demo quick-load */}
            <button
              id="btn-load-trap"
              onClick={() => runTrapDemo()}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-500/40 hover:bg-amber-500/25 transition-all"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>BEAT THE TRAP</span>
            </button>

            {/* Main analyze button */}
            <button
              id="btn-analyze"
              onClick={handleAnalyze}
              disabled={isLoading}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-brand-gradient hover:opacity-90 transition-all shadow-glow-brand hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Brain className="w-4 h-4" />
              <span>{isLoading ? 'Analyzing...' : 'Analyze These Reels'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Trap Scenario Hint ──────────────────────────────────── */}
      {showTrapHint && anyTrapSelected && (
        <div className="glass-panel rounded-2xl p-4 border-amber-500/30 flex items-start gap-4 animate-pulse-slow">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-200">
            <strong className="text-amber-300">Trap scenario detected!</strong> You've selected reels that include Java + Coding Interview + SWE Lifestyle + Laptop.
            A naive system would output "Another Java Reel". Click <strong>Analyze These Reels</strong> to see TechReel AI infer <em>Software Engineering & Technology</em> instead.
          </div>
        </div>
      )}

      {/* ── Reel Cards Grid ─────────────────────────────────────── */}
      {reels.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {reels.map((reel: Reel, idx: number) => (
            <ReelCard
              key={reel.id}
              reel={reel}
              index={idx}
              selected={selectedReels.includes(reel.id)}
              onToggle={toggleReelSelection}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-slate-500 space-y-3">
          <Brain className="w-12 h-12 text-slate-700 mx-auto animate-spin" />
          <p className="text-sm">Loading demo reels from backend...</p>
        </div>
      )}

      {/* ── Quick Tip ───────────────────────────────────────────── */}
      {reels.length > 0 && (
        <div className="max-w-2xl mx-auto glass-panel rounded-2xl p-5 flex items-start gap-4 border-brand-500/20">
          <Zap className="w-5 h-5 text-brand-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 leading-relaxed space-y-1">
            <p className="font-semibold text-white">How to get the best demo result:</p>
            <p>Select <strong className="text-brand-300">Reels #1–4</strong> (Java meme, SWE lifestyle, Coding interview, Laptop) to trigger the built-in trap.
              The AI should infer <strong className="text-emerald-300">Software Engineering & Technology</strong> — not just "Java".</p>
            <p className="text-slate-500">Or select all 8 reels to see a richer interest profile with AI/ML and Cybersecurity signals.</p>
          </div>
        </div>
      )}

    </div>
  );
};
