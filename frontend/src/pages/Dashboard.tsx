import React from 'react';
import { useStore } from '../store/useStore';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { 
  Layers, 
  Brain, 
  Sparkles, 
  Award, 
  ArrowUpRight,
  Filter
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { currentAnalysis, reels, setActiveTab, runAnalysis } = useStore();

  const reelsCount = currentAnalysis?.reels_analyzed || reels.length || 8;
  const techAffinity = currentAnalysis?.tech_affinity_score || 87.5;
  const topInterest = currentAnalysis?.interest_detected || 'Software Engineering';
  const confidence = currentAnalysis?.interest_profile.confidence
    ? Math.round(currentAnalysis.interest_profile.confidence * 100)
    : 92;

  // Chart data for metrics
  const scoresData = currentAnalysis ? [
    { name: 'Interest Match', score: Math.round(currentAnalysis.recommendation.scores.interest_match * 100) },
    { name: 'Context Fit', score: Math.round(currentAnalysis.recommendation.scores.context_match * 100) },
    { name: 'Edu Value', score: Math.round(currentAnalysis.recommendation.scores.educational_value * 100) },
    { name: 'Career Value', score: Math.round(currentAnalysis.recommendation.scores.career_value * 100) },
    { name: 'Quality Score', score: Math.round(currentAnalysis.recommendation.scores.quality_score) },
    { name: 'Diversity', score: Math.round(currentAnalysis.recommendation.scores.diversity_score) },
  ] : [
    { name: 'Interest Match', score: 94 },
    { name: 'Context Fit', score: 89 },
    { name: 'Edu Value', score: 92 },
    { name: 'Career Value', score: 86 },
    { name: 'Quality Score', score: 91 },
    { name: 'Diversity', score: 88 },
  ];

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
            <span>Student AI Intelligence Dashboard</span>
          </h1>
          <p className="text-sm text-slate-400">Overview of Reel interaction analysis, inferred interests, and recommendation metrics</p>
        </div>
        <button
          onClick={() => runAnalysis()}
          className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-semibold text-white bg-brand-gradient hover:opacity-90 transition-all shadow-glow-brand flex items-center space-x-2"
        >
          <Brain className="w-4 h-4" />
          <span>Re-Run AI Inference</span>
        </button>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="glass-panel p-5 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Reels Analyzed</span>
            <Layers className="w-4 h-4 text-brand-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{reelsCount}</div>
          <div className="text-[11px] text-slate-400">Interaction dataset loaded</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Tech Affinity</span>
            <Brain className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-cyan-400">{techAffinity}%</div>
          <div className="text-[11px] text-emerald-400 flex items-center">
            <span>High technological engagement</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Top Inferred Interest</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-extrabold text-purple-300 truncate">{topInterest}</div>
          <div className="text-[11px] text-slate-400">Broader semantic domain</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">AI Confidence</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400">{confidence}%</div>
          <div className="text-[11px] text-emerald-300">High inference confidence</div>
        </div>

      </div>

      {/* Main Grid Section */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Chart Card */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Award className="w-4 h-4 text-brand-400" />
              <span>Recommendation Quality Metrics</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">Demo Evaluation Metrics</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoresData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0d1529', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                />
                <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                  {scoresData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#38bdf8' : '#8b5cf6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Links & Status */}
        <div className="glass-panel p-6 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center space-x-2 mb-3">
              <Filter className="w-4 h-4 text-amber-400" />
              <span>System Status</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-800">
                <span className="text-slate-300">AI Provider</span>
                <span className="font-mono text-brand-300 font-medium">
                  {currentAnalysis?.ai_provider_used || 'Local Semantic Engine'}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-800">
                <span className="text-slate-300">Hype Filter</span>
                <span className="font-mono text-emerald-400 font-medium">Active (Pattern Detection)</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-800">
                <span className="text-slate-300">Diversity Engine</span>
                <span className="font-mono text-cyan-400 font-medium">Active (Repetition Penalty)</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-800">
                <span className="text-slate-300">Trap Prevention</span>
                <span className="font-mono text-amber-400 font-medium">Active (Not Surface Match)</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-col space-y-2">
            <button
              onClick={() => setActiveTab('interests')}
              className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-white bg-white/5 hover:bg-white/10 transition-colors flex items-center justify-between"
            >
              <span>View Full Interest Profile</span>
              <ArrowUpRight className="w-4 h-4 text-brand-400" />
            </button>
            <button
              onClick={() => setActiveTab('recommendation')}
              className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-white bg-white/5 hover:bg-white/10 transition-colors flex items-center justify-between"
            >
              <span>View Latest Recommendation</span>
              <ArrowUpRight className="w-4 h-4 text-purple-400" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
