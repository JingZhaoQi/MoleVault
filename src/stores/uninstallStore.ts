import { create } from "zustand";
import { api } from "@/lib/tauri";
import type { UninstallApp } from "@/lib/types";

interface UninstallState {
  apps: UninstallApp[];
  selectedApp: UninstallApp | null;
  loading: boolean;
  loadingDetails: boolean;
  uninstalling: boolean;
  error: string | null;
  searchQuery: string;
  sortBy: "name" | "size";
  sortOrder: "asc" | "desc";
  loadApps: () => Promise<void>;
  selectApp: (app: UninstallApp) => Promise<void>;
  uninstall: (appName: string) => Promise<void>;
  setSearch: (q: string) => void;
  toggleSort: (s: "name" | "size") => void;
}

export const useUninstallStore = create<UninstallState>((set, get) => ({
  apps: [],
  selectedApp: null,
  loading: false,
  loadingDetails: false,
  uninstalling: false,
  error: null,
  searchQuery: "",
  sortBy: "name",
  sortOrder: "asc",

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

  selectApp: async (app) => {
    set({ selectedApp: app, loadingDetails: true });
    try {
      const details = await api.uninstall.details(app.path);
      set({ selectedApp: details, loadingDetails: false });
    } catch (e) {
      set({
        selectedApp: { ...app, size: 0, icon: "", remnants: [] },
        loadingDetails: false,
        error: e instanceof Error ? e.message : String(e),
      });
    }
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

  setSearch: (q) => set({ searchQuery: q }),
  toggleSort: (field: "name" | "size") => {
    const { sortBy, sortOrder } = get();
    if (sortBy === field) {
      set({ sortOrder: sortOrder === "asc" ? "desc" : "asc" });
    } else {
      set({ sortBy: field, sortOrder: field === "size" ? "desc" : "asc" });
    }
  },
}));
