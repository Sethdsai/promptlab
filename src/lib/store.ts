import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ─── Types ──────────────────────────────────────────────────────────────────

export type ActiveTab = 'playground' | 'benchmark' | 'history' | 'leaderboard';

export interface BenchmarkResult {
  id: string;
  provider: string;
  model: string;
  prompt: string;
  response: string;
  latencyMs: number;
  tokensUsed: number;
  firstTokenMs: number | null;
  error: string | null;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  provider?: string;
  model?: string;
  latencyMs?: number;
  tokensUsed?: number;
  createdAt: string;
}

// ─── Store State Shape ──────────────────────────────────────────────────────

interface AppState {
  // Navigation
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;

  // Sidebar
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // AI Provider & Model Selection
  selectedProvider: string | null;
  setSelectedProvider: (provider: string | null) => void;
  selectedModel: string | null;
  setSelectedModel: (model: string | null) => void;

  // Benchmark Results (in-memory cache, not persisted)
  benchmarkResults: BenchmarkResult[];
  setBenchmarkResults: (results: BenchmarkResult[]) => void;
  addBenchmarkResult: (result: BenchmarkResult) => void;
  clearBenchmarkResults: () => void;

  // Theme (persisted to localStorage)
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  setDarkMode: (dark: boolean) => void;

  // Hydration guard
  _hydrated: boolean;
}

// ─── Zustand Store ──────────────────────────────────────────────────────────

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Navigation
      activeTab: 'playground' as ActiveTab,
      setActiveTab: (tab) => set({ activeTab: tab }),

      // Sidebar
      sidebarOpen: true,
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      // AI Provider & Model
      selectedProvider: null,
      setSelectedProvider: (provider) => set({ selectedProvider: provider }),
      selectedModel: null,
      setSelectedModel: (model) => set({ selectedModel: model }),

      // Benchmark Results (not persisted — runtime only)
      benchmarkResults: [],
      setBenchmarkResults: (results) => set({ benchmarkResults: results }),
      addBenchmarkResult: (result) =>
        set((state) => ({
          benchmarkResults: [...state.benchmarkResults, result],
        })),
      clearBenchmarkResults: () => set({ benchmarkResults: [] }),

      // Theme
      isDarkMode: true, // Default to dark mode
      toggleDarkMode: () =>
        set((state) => ({ isDarkMode: !state.isDarkMode })),
      setDarkMode: (dark) => set({ isDarkMode: dark }),

      // Hydration guard
      _hydrated: false,
    }),
    {
      name: 'promptlab-store',
      // Only persist specific fields — benchmark results kept in memory only
      partialize: (state) => ({
        isDarkMode: state.isDarkMode,
        sidebarOpen: state.sidebarOpen,
        selectedProvider: state.selectedProvider,
        selectedModel: state.selectedModel,
      }),
      // Mark as hydrated after rehydration completes
      onRehydrateStorage: () => (state) => {
        if (state) {
          state._hydrated = true;
        }
      },
    }
  )
);

// ─── Selector Hooks (Optimized — prevent unnecessary re-renders) ────────────

/** Get only the active tab — components using this won't re-render on other state changes */
export const useActiveTab = () =>
  useAppStore((state) => state.activeTab);

export const useSidebarOpen = () =>
  useAppStore((state) => state.sidebarOpen);

export const useSelectedProvider = () =>
  useAppStore((state) => state.selectedProvider);

export const useSelectedModel = () =>
  useAppStore((state) => state.selectedModel);

export const useBenchmarkResults = () =>
  useAppStore((state) => state.benchmarkResults);

export const useIsDarkMode = () =>
  useAppStore((state) => state.isDarkMode);

/** Returns true once the store has hydrated from localStorage */
export const useHydrated = () =>
  useAppStore((state) => state._hydrated);
