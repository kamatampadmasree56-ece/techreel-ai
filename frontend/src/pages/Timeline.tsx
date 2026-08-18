import React from 'react';
import { useStore } from '../store/useStore';
import { 
  Heart, 
  Bookmark, 
  Share2, 
  RotateCcw, 
  Clock, 
  Layers, 
  Sparkles
} from 'lucide-react';

export const Timeline: React.FC = () => {
  const { reels, presets, selectedPresetKey, loadPreset, loadDemoData, runAnalysis } = useStore();

  React.useEffect(() => {
    if (!reels || reels.length === 0) {
      loadDemoData();
    }
  }, []);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
            <Layers className="w-6 h-6 text-brand-400" />
            <span>Student Reel Interaction Timeline</span>
          </h1>
          <p className="text-sm text-slate-400">
            Recorded history of short-form Reel interactions with watch time, explicit signals, and metadata.
          </p>
        </div>

        <button
          onClick={() => runAnalysis()}
          className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-semibold text-white bg-brand-gradient hover:opacity-90 transition-all shadow-glow-brand flex items-center space-x-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>Analyze Interaction History</span>
        </button>
      </div>

      {/* Preset Persona Selector */}
      {Object.keys(presets).length > 0 && (
        <div className="glass-panel p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-brand-500/20">
          <div className="text-xs space-y-0.5">
            <span className="font-bold text-white uppercase font-mono tracking-wider">Select Student Persona Preset:</span>
            <p className="text-slate-400 text-[11px]">Switch between different student Reel scrolling profiles</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.entries(presets).map(([key, preset]) => (
              <button
                key={key}
                onClick={() => loadPreset(key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  selectedPresetKey === key
                    ? 'bg-brand-500 text-white font-bold shadow-glow-brand'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Reel Cards Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {reels.map((reel, idx) => {
          return (
            <div 
              key={reel.id || idx}
              className="glass-panel-interactive rounded-2xl overflow-hidden flex flex-col justify-between p-5 space-y-4 relative"
            >
              
              {/* Header Badge & Category */}
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider bg-brand-500/10 border border-brand-500/20 text-brand-300">
                  {reel.category}
                </span>
                <span className="text-[10px] font-mono text-slate-400 flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{reel.duration_seconds}s</span>
                </span>
              </div>

              {/* Title & Description */}
              <div className="space-y-1.5 flex-1">
                <h3 className="text-sm font-bold text-white line-clamp-2 leading-snug">
                  {reel.title}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {reel.description}
                </p>
              </div>

              {/* Watch % Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Watch Completion</span>
                  <span className="font-mono font-bold text-brand-400">{reel.watch_percentage}%</span>
                </div>
                <div className="w-full h-1.5 bg-surface-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand-gradient rounded-full transition-all duration-500"
                    style={{ width: `${reel.watch_percentage}%` }}
                  />
                </div>
              </div>

              {/* Interaction Indicators (Liked, Saved, Shared, Replayed) */}
              <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
                
                <div className="flex items-center space-x-3">
                  <span 
                    title="Liked"
                    className={`flex items-center space-x-1 ${reel.liked ? 'text-rose-400 font-bold' : 'text-slate-500'}`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${reel.liked ? 'fill-rose-400' : ''}`} />
                  </span>

                  <span 
                    title="Saved"
                    className={`flex items-center space-x-1 ${reel.saved ? 'text-amber-400 font-bold' : 'text-slate-500'}`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${reel.saved ? 'fill-amber-400' : ''}`} />
                  </span>

                  <span 
                    title="Shared"
                    className={`flex items-center space-x-1 ${reel.shared ? 'text-cyan-400 font-bold' : 'text-slate-500'}`}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </span>

                  {reel.replayed && (
                    <span 
                      title="Replayed"
                      className="flex items-center space-x-1 text-purple-400 font-bold"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>

                <span className="text-[10px] text-slate-400 font-mono">
                  {reel.context}
                </span>

              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
