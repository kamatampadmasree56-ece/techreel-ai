import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { 
  CheckCircle2, 
  Loader2, 
  Brain, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export const Analysis: React.FC = () => {
  const { currentAnalysis, setActiveTab } = useStore();

  const defaultSteps = [
    '✓ Parsing Reel context & metadata',
    '✓ Extracting semantic signals per Reel',
    '✓ Analyzing behavioral interaction signals',
    '✓ Mapping topics to semantic concept domains',
    '✓ Building cross-content relationship graph',
    '✓ Inferring broader interest profile',
    '✓ Running hype/quality filter on candidates',
    '✓ Scoring recommendation candidates',
    '✓ Applying diversity engine',
    '✓ Generating recommendation with explanation',
  ];

  const steps = currentAnalysis?.analysis_steps || defaultSteps;
  const [completedCount, setCompletedCount] = useState<number>(0);

  useEffect(() => {
    setCompletedCount(0);
    const interval = setInterval(() => {
      setCompletedCount((prev) => {
        if (prev < steps.length) {
          return prev + 1;
        }
        clearInterval(interval);
        return prev;
      });
    }, 250);

    return () => clearInterval(interval);
  }, [steps]);

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-brand-gradient p-0.5 mx-auto shadow-glow-brand flex items-center justify-center">
          <div className="w-full h-full bg-surface-900 rounded-[14px] flex items-center justify-center">
            <Brain className="w-6 h-6 text-brand-400" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-white">AI Analysis & Interest Inference Panel</h1>
        <p className="text-sm text-slate-400">Executing multi-signal analysis pipeline on Reel history</p>
      </div>

      {/* Progress Steps Card */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-brand-300">
            Pipeline Execution Progress
          </span>
          <span className="text-xs font-mono font-bold text-emerald-400">
            {completedCount}/{steps.length} Steps Completed
          </span>
        </div>

        {/* Step Items List */}
        <div className="space-y-3 pt-2">
          {steps.map((step, idx) => {
            const isDone = idx < completedCount;
            const isCurrent = idx === completedCount;
            
            return (
              <div 
                key={idx}
                className={`flex items-center space-x-3 p-3 rounded-xl transition-all ${
                  isDone 
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300' 
                    : isCurrent 
                      ? 'bg-brand-500/15 border border-brand-500/30 text-brand-200 shadow-glow-brand' 
                      : 'opacity-40 text-slate-400'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                ) : isCurrent ? (
                  <Loader2 className="w-5 h-5 text-brand-400 animate-spin flex-shrink-0" />
                ) : (
                  <div className="w-5 h-5 rounded-full border border-slate-600 flex-shrink-0" />
                )}
                
                <span className="text-xs font-medium font-mono">{step}</span>
              </div>
            );
          })}
        </div>

        {/* Action Bar when Complete */}
        {completedCount >= steps.length && (
          <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-300 flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Inference Complete! Provider: <strong className="text-white">{currentAnalysis?.ai_provider_used || 'Local Semantic Engine'}</strong></span>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => setActiveTab('interests')}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-brand-500 hover:bg-brand-600 transition-colors flex items-center space-x-1.5"
              >
                <span>View Interest Profile</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
