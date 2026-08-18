import React from 'react';
import { useStore } from '../store/useStore';
import {
  Sparkles,
  Brain,
  Play,
  Square,
  Layers,
  Network,
  Compass,
  AlertTriangle,
  Activity,
  Award,
  MousePointer2,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    isJudgeDemoActive,
    startJudgeDemo,
    stopJudgeDemo,
    runTrapDemo,
    judgeStep,
    selectedReels,
  } = useStore();

  const navItems = [
    { id: 'landing', label: 'Home', icon: Compass },
    { id: 'selector', label: 'Select Reels', icon: MousePointer2, badge: selectedReels.length || undefined },
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'timeline', label: 'Reel History', icon: Layers },
    { id: 'analysis', label: 'AI Analysis', icon: Brain },
    { id: 'interests', label: 'Interest Profile', icon: Sparkles },
    { id: 'graph', label: 'Interest Graph', icon: Network },
    { id: 'recommendation', label: 'Recommendation', icon: Award },
    { id: 'trap', label: 'Trap Demo 🎯', icon: AlertTriangle },
  ];

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-white/10 bg-surface-900/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Brand Logo */}
          <div
            onClick={() => setActiveTab('landing')}
            className="flex items-center space-x-3 cursor-pointer group flex-shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-brand-gradient p-0.5 shadow-glow-brand flex items-center justify-center group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-surface-900 rounded-[10px] flex items-center justify-center">
                <Brain className="w-5 h-5 text-brand-400" />
              </div>
            </div>
            <div>
              <span className="text-lg font-bold text-white tracking-tight">
                TechReel<span className="text-gradient">.AI</span>
              </span>
              <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[10px] font-mono font-medium text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-full">
                PromptWars
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-brand-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {/* Badge for selected reel count */}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2 flex-shrink-0">

            {/* Run Trap Demo */}
            <button
              onClick={() => runTrapDemo()}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 transition-colors shadow-sm"
              title="Demonstrates the Java trap scenario"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span className="hidden sm:inline">Beat Trap</span>
            </button>

            {/* Judge Demo Toggle */}
            {isJudgeDemoActive ? (
              <button
                onClick={stopJudgeDemo}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-300 bg-rose-500/20 border border-rose-500/40 hover:bg-rose-500/30 transition-colors animate-pulse"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop ({judgeStep}/6)</span>
              </button>
            ) : (
              <button
                onClick={startJudgeDemo}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-brand-gradient hover:opacity-90 transition-all shadow-glow-brand hover:scale-105"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>JUDGE DEMO</span>
              </button>
            )}

          </div>
        </div>

        {/* Mobile Sub-Navigation */}
        <div className="lg:hidden flex items-center overflow-x-auto py-2 space-x-1 border-t border-white/5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap ${
                  isActive
                    ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full bg-brand-500 text-white text-[9px] font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
};
