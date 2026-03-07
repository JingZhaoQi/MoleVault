import { create } from "zustand";
import { api } from "@/lib/tauri";
import type { UninstallApp } from "@/lib/types";

interface UninstallState {
  apps: UninstallApp[];
  selectedApp: UninstallApp | null;
  loading: boolean;
  uninstalling: boolean;
  error: string | null;
  searchQuery: string;
  sortBy: "name" | "size";
  loadApps: () => Promise<void>;
  selectApp: (app: UninstallApp | null) => void;
  uninstall: (appName: string) => Promise<void>;
  setSearch: (q: string) => void;
  setSort: (s: "name" | "size") => void;
}

export const useUninstallStore = create<UninstallState>((set, get) => ({
  apps: [],
  selectedApp: null,
  loading: false,
  uninstalling: false,
  error: null,
  searchQuery: "",
  sortBy: "name",

  loadApps: async () => {
    set({ loading: true, error: null, selectedApp: null });
    try {
      const apps = await api.uninstall.list();
      set({ apps, loading: false });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        loading: false,
      });
    }
  },

  selectApp: (app) => {
    set({ selectedApp: app });
  },

  uninstall: async (appName) => {
    set({ uninstalling: true, error: null });
    try {
      await api.uninstall.remove(appName);
      const apps = get().apps.filter((a) => a.name !== appName);
      set({ uninstalling: false, selectedApp: null, apps });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        uninstalling: false,
      });
    }
  },

  setSearch: (q) => {
    set({ searchQuery: q });
  },

  setSort: (s) => {
    set({ sortBy: s });
  },
}));
