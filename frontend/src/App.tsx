import React, { useEffect } from 'react';
import { useStore } from './store/useStore';
import { Navbar } from './components/Navbar';
import { Landing } from './pages/Landing';
import { ReelSelector } from './pages/ReelSelector';
import { Dashboard } from './pages/Dashboard';
import { Timeline } from './pages/Timeline';
import { Analysis } from './pages/Analysis';
import { InterestProfile } from './pages/InterestProfile';
import { InterestGraph } from './pages/InterestGraph';
import { Recommendation } from './pages/Recommendation';
import { TrapDemo } from './pages/TrapDemo';
import { AlertCircle, Play } from 'lucide-react';

export const App: React.FC = () => {
  const {
    activeTab,
    error,
    loadDemoData,
    isJudgeDemoActive,
    judgeStep
  } = useStore();

  useEffect(() => {
    loadDemoData();
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'landing':
        return <Landing />;
      case 'selector':
        return <ReelSelector />;
      case 'dashboard':
        return <Dashboard />;
      case 'timeline':
        return <Timeline />;
      case 'analysis':
        return <Analysis />;
      case 'interests':
        return <InterestProfile />;
      case 'graph':
        return <InterestGraph />;
      case 'recommendation':
        return <Recommendation />;
      case 'trap':
        return <TrapDemo />;
      default:
        return <Landing />;
    }
  };

  return (
    <div className="min-h-screen bg-surface-900 text-slate-100 flex flex-col font-sans antialiased">

      {/* Top Navbar */}
      <Navbar />

      {/* Judge Demo Banner */}
      {isJudgeDemoActive && (
        <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-900 border-b border-purple-500/30 px-4 py-2 text-center text-xs font-mono text-purple-200 flex items-center justify-center space-x-2 animate-pulse">
          <Play className="w-3.5 h-3.5 fill-current text-purple-400" />
          <span>
            <strong>JUDGE PRESENTATION DEMO MODE ACTIVE</strong> — Step {judgeStep}/6 Automated Progression
          </span>
        </div>
      )}

      {/* Backend API Error Banner */}
      {error && (
        <div className="bg-rose-950/80 border-b border-rose-500/40 px-4 py-3 text-center text-xs text-rose-200 flex items-center justify-center space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Page Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>TechReel AI — PromptWars Build v2.0</span>
          <span>Watched Reels → Context → Underlying Interest → Hype Check → Useful Tech Reel</span>
        </div>
      </footer>

    </div>
  );
};

export default App;
