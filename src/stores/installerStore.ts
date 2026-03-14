import { create } from "zustand";
import { api } from "@/lib/tauri";
import type { InstallerFile } from "@/lib/types";

interface InstallerState {
  files: InstallerFile[];
  selectedPaths: Set<string>;
  loading: boolean;
  deleting: boolean;
  error: string | null;
  scan: () => Promise<void>;
  remove: () => Promise<void>;
  togglePath: (path: string) => void;
  selectAll: () => void;
  deselectAll: () => void;
}

export const useInstallerStore = create<InstallerState>((set, get) => ({
  files: [],
  selectedPaths: new Set<string>(),
  loading: false,
  deleting: false,
  error: null,

  scan: async () => {
    set({ loading: true, error: null, selectedPaths: new Set<string>() });
    try {
      const result = await api.installer.scan();
      const files = result.files;
      set({ files, loading: false });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        loading: false,
      });
    }
  },

  remove: async () => {
    set({ deleting: true, error: null });
    try {
      const paths = Array.from(get().selectedPaths);
      await api.installer.remove(paths);
      const remaining = get().files.filter(
        (f) => !get().selectedPaths.has(f.path),
      );
      set({ deleting: false, files: remaining, selectedPaths: new Set<string>() });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        deleting: false,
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
      selectedPaths: new Set(get().files.map((f) => f.path)),
    });
  },

  deselectAll: () => {
    set({ selectedPaths: new Set<string>() });
  },
}));
