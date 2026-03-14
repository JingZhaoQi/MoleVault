import { create } from "zustand";
import { api } from "@/lib/tauri";
import type { AnalyzeResult } from "@/lib/types";

interface AnalyzeState {
  result: AnalyzeResult | null;
  currentPath: string;
  pathHistory: string[];
  resultCache: Record<string, AnalyzeResult>;
  loading: boolean;
  error: string | null;
  scan: (path: string) => Promise<void>;
  drillDown: (path: string) => void;
  goUp: () => void;
  goToPath: (path: string) => void;
}

export const useAnalyzeStore = create<AnalyzeState>((set, get) => ({
  result: null,
  currentPath: "",
  pathHistory: [],
  resultCache: {},
  loading: false,
  error: null,

  scan: async (path: string) => {
    set({ loading: true, error: null });
    try {
      const raw = await api.analyze.scan(path);
      const result: AnalyzeResult = {
        path: raw.path ?? path,
        entries: Array.isArray(raw.entries) ? raw.entries : [],
        total_size: raw.total_size ?? 0,
        total_files: raw.total_files ?? 0,
      };
      set((state) => ({
        result,
        currentPath: path,
        loading: false,
        resultCache: { ...state.resultCache, [path]: result },
      }));
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loading: false });
    }
  },

  drillDown: (path: string) => {
    const { currentPath, pathHistory, resultCache } = get();
    const newHistory = [...pathHistory, currentPath];
    // Check cache first
    const cached = resultCache[path];
    if (cached) {
      set({ result: cached, currentPath: path, pathHistory: newHistory });
    } else {
      set({ pathHistory: newHistory });
      get().scan(path);
    }
  },

  goUp: () => {
    const { pathHistory, resultCache } = get();
    if (pathHistory.length === 0) return;
    const prev = pathHistory[pathHistory.length - 1];
    const newHistory = pathHistory.slice(0, -1);
    // Use cached result — no re-scan
    const cached = resultCache[prev];
    if (cached) {
      set({ result: cached, currentPath: prev, pathHistory: newHistory });
    } else {
      set({ pathHistory: newHistory });
      get().scan(prev);
    }
  },

  goToPath: (path: string) => {
    const { pathHistory, resultCache } = get();
    const idx = pathHistory.indexOf(path);
    const newHistory = idx !== -1 ? pathHistory.slice(0, idx) : [];
    const cached = resultCache[path];
    if (cached) {
      set({ result: cached, currentPath: path, pathHistory: newHistory });
    } else {
      set({ pathHistory: newHistory });
      get().scan(path);
    }
  },
}));
