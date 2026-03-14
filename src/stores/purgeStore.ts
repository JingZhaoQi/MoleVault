import { create } from "zustand";
import { api } from "@/lib/tauri";
import type { PurgeProject } from "@/lib/types";

interface PurgeState {
  projects: PurgeProject[];
  selectedPaths: Set<string>;
  loading: boolean;
  purging: boolean;
  error: string | null;
  sortBy: "name" | "size";
  sortOrder: "asc" | "desc";
  scan: () => Promise<void>;
  purge: () => Promise<void>;
  togglePath: (path: string) => void;
  selectAll: () => void;
  deselectAll: () => void;
  toggleSort: (field: "name" | "size") => void;
}

export const usePurgeStore = create<PurgeState>((set, get) => ({
  projects: [],
  selectedPaths: new Set<string>(),
  loading: false,
  purging: false,
  error: null,
  sortBy: "size",
  sortOrder: "desc",

  scan: async () => {
    set({ loading: true, error: null, selectedPaths: new Set<string>() });
    try {
      const raw = await api.purge.scan();
      const projects = Array.isArray(raw) ? raw : (raw as any).projects ?? [];
      set({ projects, loading: false });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        loading: false,
      });
    }
  },

  purge: async () => {
    set({ purging: true, error: null });
    try {
      const paths = Array.from(get().selectedPaths);
      await api.purge.remove(paths);
      const remaining = get().projects.filter(
        (p) => !get().selectedPaths.has(p.path),
      );
      set({ purging: false, projects: remaining, selectedPaths: new Set<string>() });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        purging: false,
      });
    }
  },

  togglePath: (path) => {
    const next = new Set(get().selectedPaths);
    if (next.has(path)) {
      next.delete(path);
    } else {
      next.add(path);
    }
    set({ selectedPaths: next });
  },

  selectAll: () => {
    set({
      selectedPaths: new Set(get().projects.map((p) => p.path)),
    });
  },

  deselectAll: () => {
    set({ selectedPaths: new Set<string>() });
  },

  toggleSort: (field: "name" | "size") => {
    const { sortBy, sortOrder } = get();
    if (sortBy === field) {
      set({ sortOrder: sortOrder === "asc" ? "desc" : "asc" });
    } else {
      set({ sortBy: field, sortOrder: field === "size" ? "desc" : "asc" });
    }
  },
}));
