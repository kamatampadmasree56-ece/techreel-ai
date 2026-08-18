import { create } from 'zustand';
import type { AnalysisResult, Reel, TrapDemoResult } from '../types';
import { analyzeAndRecommend, getDemoReels, getPresets, getTrapDemo } from '../api/client';

interface AppState {
  reels: Reel[];
  currentAnalysis: AnalysisResult | null;
  trapDemoResult: TrapDemoResult | null;
  isLoading: boolean;
  error: string | null;
  activeTab: string;
  isJudgeDemoActive: boolean;
  judgeStep: number;
  presets: Record<string, { name: string; description: string; reels: Reel[] }>;
  selectedPresetKey: string;
  
  // Actions
  setActiveTab: (tab: string) => void;
  loadDemoData: () => Promise<void>;
  loadPreset: (presetKey: string) => Promise<void>;
  runAnalysis: (reelsToAnalyze?: Reel[]) => Promise<void>;
  runTrapDemo: () => Promise<void>;
  startJudgeDemo: () => void;
  stopJudgeDemo: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  reels: [],
  currentAnalysis: null,
  trapDemoResult: null,
  isLoading: false,
  error: null,
  activeTab: 'landing',
  isJudgeDemoActive: false,
  judgeStep: 0,
  presets: {},
  selectedPresetKey: 'software_engineering_trap',

  setActiveTab: (tab: string) => set({ activeTab: tab }),

  loadDemoData: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await getDemoReels();
      const presetsData = await getPresets().catch(() => ({}));
      set({ reels: data.reels, presets: presetsData, isLoading: false });
    } catch (err: any) {
      console.error('Failed to load demo reels:', err);
      set({ error: 'Could not connect to backend server. Ensure FastAPI backend is running.', isLoading: false });
    }
  },

  loadPreset: async (presetKey: string) => {
    const presets = get().presets;
    if (presets[presetKey]) {
      const targetReels = presets[presetKey].reels;
      set({ reels: targetReels, selectedPresetKey: presetKey });
      await get().runAnalysis(targetReels);
    }
  },

  runAnalysis: async (reelsToAnalyze?: Reel[]) => {
    const targetReels = reelsToAnalyze || get().reels;
    if (!targetReels || targetReels.length === 0) {
      // Auto load first if empty
      await get().loadDemoData();
    }
    const finalReels = reelsToAnalyze || get().reels;

    set({ isLoading: true, error: null, activeTab: 'analysis' });
    try {
      const result = await analyzeAndRecommend(finalReels);
      set({ currentAnalysis: result, isLoading: false });
    } catch (err: any) {
      console.error('Analysis failed:', err);
      set({ error: err.message || 'Analysis failed. Make sure backend is running.', isLoading: false });
    }
  },

  runTrapDemo: async () => {
    set({ isLoading: true, error: null, activeTab: 'trap' });
    try {
      const result = await getTrapDemo();
      set({
        trapDemoResult: result,
        currentAnalysis: result.ai_result,
        reels: result.trap_reels,
        isLoading: false,
      });
    } catch (err: any) {
      console.error('Trap demo failed:', err);
      set({ error: err.message || 'Trap demo failed', isLoading: false });
    }
  },

  startJudgeDemo: async () => {
    set({ isJudgeDemoActive: true, judgeStep: 1, activeTab: 'timeline' });
    
    // Step 1: Load reels
    await get().loadDemoData();
    
    // Auto transition step 2 (Analysis) after 2.5s
    setTimeout(async () => {
      if (!get().isJudgeDemoActive) return;
      set({ judgeStep: 2, activeTab: 'analysis' });
      await get().runAnalysis();

      // Auto transition step 3 (Interest Profile) after 3s
      setTimeout(() => {
        if (!get().isJudgeDemoActive) return;
        set({ judgeStep: 3, activeTab: 'interests' });

        // Auto transition step 4 (Interest Graph) after 3s
        setTimeout(() => {
          if (!get().isJudgeDemoActive) return;
          set({ judgeStep: 4, activeTab: 'graph' });

          // Auto transition step 5 (Recommendation) after 3s
          setTimeout(() => {
            if (!get().isJudgeDemoActive) return;
            set({ judgeStep: 5, activeTab: 'recommendation' });

            // Auto transition step 6 (Trap comparison) after 3.5s
            setTimeout(async () => {
              if (!get().isJudgeDemoActive) return;
              set({ judgeStep: 6, activeTab: 'trap' });
              await get().runTrapDemo();
            }, 3500);
          }, 3000);
        }, 3000);
      }, 3000);
    }, 2500);
  },

  stopJudgeDemo: () => {
    set({ isJudgeDemoActive: false, judgeStep: 0 });
  },
}));
