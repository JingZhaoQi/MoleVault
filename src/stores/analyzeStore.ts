import { create } from "zustand";
import { api } from "@/lib/tauri";
import type { AnalyzeResult } from "@/lib/types";

interface AnalyzeState {
  result: AnalyzeResult | null;
  currentPath: string;
  pathHistory: string[];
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
  loading: false,
  error: null,

  scan: async (path: string) => {
    set({ loading: true, error: null });
    try {
      const result = await api.analyze.scan(path);
      set({ result, currentPath: path, loading: false });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loading: false });
    }
  },

  drillDown: (path: string) => {
    const { currentPath, pathHistory, scan } = get();
    set({ pathHistory: [...pathHistory, currentPath] });
    scan(path);
  },

  goUp: () => {
    const { pathHistory, scan } = get();
    if (pathHistory.length === 0) return;
    const prev = pathHistory[pathHistory.length - 1];
    set({ pathHistory: pathHistory.slice(0, -1) });
    scan(prev);
  },

  goToPath: (path: string) => {
    const { pathHistory, scan } = get();
    const idx = pathHistory.indexOf(path);
    if (idx !== -1) {
      set({ pathHistory: pathHistory.slice(0, idx) });
    } else {
      set({ pathHistory: [] });
    }
    scan(path);
  },
}));
