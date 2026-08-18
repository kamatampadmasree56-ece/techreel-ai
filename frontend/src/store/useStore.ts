import { create } from 'zustand';
import type { AnalysisResult, Reel, TrapDemoResult } from '../types';
import { analyzeAndRecommend, getDemoReels, getPresets, getTrapDemo } from '../api/client';

interface AppState {
  reels: Reel[];
  selectedReels: string[];          // IDs of reels user has "selected" to watch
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

  // Reel selection actions
  toggleReelSelection: (reelId: string) => void;
  selectAllReels: () => void;
  clearReelSelection: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  reels: [],
  selectedReels: [],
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

  // ─── Reel Selection ────────────────────────────────────────────────────────

  toggleReelSelection: (reelId: string) => {
    const current = get().selectedReels;
    if (current.includes(reelId)) {
      set({ selectedReels: current.filter(id => id !== reelId) });
    } else {
      set({ selectedReels: [...current, reelId] });
    }
  },

  selectAllReels: () => {
    const ids = get().reels.map(r => r.id);
    set({ selectedReels: ids });
  },

  clearReelSelection: () => set({ selectedReels: [] }),

  // ─── Data Loading ──────────────────────────────────────────────────────────

  loadDemoData: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await getDemoReels();
      const presetsData = await getPresets().catch(() => ({}));
      set({ reels: data.reels, presets: presetsData, isLoading: false });
    } catch (err: any) {
      console.error('Failed to load demo reels:', err);
      set({
        error: 'Could not connect to backend server. Ensure FastAPI backend is running on http://localhost:8000',
        isLoading: false,
      });
    }
  },

  loadPreset: async (presetKey: string) => {
    const presets = get().presets;
    if (presets[presetKey]) {
      const targetReels = presets[presetKey].reels;
      set({ reels: targetReels, selectedPresetKey: presetKey, selectedReels: [] });
      await get().runAnalysis(targetReels);
    }
  },

  // ─── Analysis Pipeline ─────────────────────────────────────────────────────

  runAnalysis: async (reelsToAnalyze?: Reel[]) => {
    // Use provided reels, else selected subset, else all reels
    let finalReels = reelsToAnalyze;

    if (!finalReels) {
      const selIds = get().selectedReels;
      const allReels = get().reels;
      if (selIds.length > 0) {
        finalReels = allReels.filter(r => selIds.includes(r.id));
      } else {
        finalReels = allReels;
      }
    }

    // Auto-load demo data if nothing available
    if (!finalReels || finalReels.length === 0) {
      await get().loadDemoData();
      finalReels = get().reels;
    }

    set({ isLoading: true, error: null, activeTab: 'analysis' });
    try {
      const result = await analyzeAndRecommend(finalReels);
      set({ currentAnalysis: result, isLoading: false });
    } catch (err: any) {
      console.error('Analysis failed:', err);
      set({
        error: err.message || 'Analysis failed. Make sure backend is running on http://localhost:8000',
        isLoading: false,
      });
    }
  },

  // ─── Trap Demo ─────────────────────────────────────────────────────────────

  runTrapDemo: async () => {
    set({ isLoading: true, error: null, activeTab: 'trap' });
    try {
      const result = await getTrapDemo();
      set({
        trapDemoResult: result,
        currentAnalysis: result.ai_result,
        reels: result.trap_reels,
        selectedReels: result.trap_reels.map(r => r.id),
        isLoading: false,
      });
    } catch (err: any) {
      console.error('Trap demo failed:', err);
      set({ error: err.message || 'Trap demo failed', isLoading: false });
    }
  },

  // ─── Judge / Automated Demo ────────────────────────────────────────────────

  startJudgeDemo: async () => {
    set({ isJudgeDemoActive: true, judgeStep: 1, activeTab: 'selector' });

    // Step 1: Load reels + show selector
    await get().loadDemoData();
    // Pre-select the trap reels for maximum visual impact
    const trapIds = get().reels.slice(0, 4).map(r => r.id);
    set({ selectedReels: trapIds });

    // Step 2: Run analysis (2.5s later)
    setTimeout(async () => {
      if (!get().isJudgeDemoActive) return;
      set({ judgeStep: 2, activeTab: 'analysis' });
      await get().runAnalysis();

      // Step 3: Interest Profile (3s later)
      setTimeout(() => {
        if (!get().isJudgeDemoActive) return;
        set({ judgeStep: 3, activeTab: 'interests' });

        // Step 4: Interest Graph (3s later)
        setTimeout(() => {
          if (!get().isJudgeDemoActive) return;
          set({ judgeStep: 4, activeTab: 'graph' });

          // Step 5: Recommendation (3s later)
          setTimeout(() => {
            if (!get().isJudgeDemoActive) return;
            set({ judgeStep: 5, activeTab: 'recommendation' });

            // Step 6: Trap comparison (3.5s later)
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
