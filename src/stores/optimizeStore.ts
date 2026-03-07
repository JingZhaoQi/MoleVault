import { create } from "zustand";
import { api } from "@/lib/tauri";
import type { OptimizeResult } from "@/lib/types";

interface OptimizeState {
  result: OptimizeResult | null;
  loading: boolean;
  fixing: boolean;
  error: string | null;
  skippedItems: Set<string>;
  check: () => Promise<void>;
  fix: () => Promise<void>;
  toggleSkip: (id: string) => void;
}

export const useOptimizeStore = create<OptimizeState>((set, get) => ({
  result: null,
  loading: false,
  fixing: false,
  error: null,
  skippedItems: new Set<string>(),

  check: async () => {
    set({ loading: true, error: null, skippedItems: new Set<string>() });
    try {
      const result = await api.optimize.preview();
      set({ result, loading: false });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        loading: false,
      });
    }
  },

  fix: async () => {
    set({ fixing: true, error: null });
    try {
      const result = await api.optimize.run();
      set({ result, fixing: false });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        fixing: false,
      });
    }
  },

  toggleSkip: (id: string) => {
    const next = new Set(get().skippedItems);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    set({ skippedItems: next });
  },
}));
