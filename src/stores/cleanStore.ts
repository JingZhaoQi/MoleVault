import { create } from "zustand";
import { api } from "@/lib/tauri";
import type { CleanResult } from "@/lib/types";

interface CleanState {
  preview: CleanResult | null;
  cleanResult: CleanResult | null;
  loading: boolean;
  cleaning: boolean;
  error: string | null;
  selectedCategories: Set<string>;
  scan: () => Promise<void>;
  clean: () => Promise<void>;
  toggleCategory: (name: string) => void;
  selectAll: () => void;
  deselectAll: () => void;
}

export const useCleanStore = create<CleanState>((set, get) => ({
  preview: null,
  cleanResult: null,
  loading: false,
  cleaning: false,
  error: null,
  selectedCategories: new Set<string>(),

  scan: async () => {
    set({ loading: true, error: null, cleanResult: null });
    try {
      const preview = await api.clean.preview();
      const allNames = new Set(preview.categories.map((c) => c.name));
      set({ preview, selectedCategories: allNames, loading: false });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        loading: false,
      });
    }
  },

  clean: async () => {
    const { preview, selectedCategories } = get();
    if (!preview) return;

    // Collect only paths from user-selected categories
    const paths = preview.categories
      .filter((c) => selectedCategories.has(c.name))
      .flatMap((c) => c.items.map((item) => item.path));

    if (paths.length === 0) return;

    set({ cleaning: true, error: null });
    try {
      const cleanResult = await api.clean.run(paths);
      set({ cleanResult, cleaning: false, preview: null });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        cleaning: false,
      });
    }
  },

  toggleCategory: (name: string) => {
    const next = new Set(get().selectedCategories);
    if (next.has(name)) {
      next.delete(name);
    } else {
      next.add(name);
    }
    set({ selectedCategories: next });
  },

  selectAll: () => {
    const { preview } = get();
    if (!preview) return;
    set({
      selectedCategories: new Set(preview.categories.map((c) => c.name)),
    });
  },

  deselectAll: () => {
    set({ selectedCategories: new Set<string>() });
  },
}));
