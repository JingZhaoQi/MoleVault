import { create } from "zustand";

export type Page =
  | "status"
  | "analyze"
  | "clean"
  | "uninstall"
  | "optimize"
  | "purge"
  | "installer"
  | "process";

interface AppState {
  currentPage: Page;
  sidebarExpanded: boolean;
  theme: "light" | "dark" | "system";
  setPage: (page: Page) => void;
  toggleSidebar: () => void;
  setTheme: (theme: "light" | "dark" | "system") => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentPage: "status",
  sidebarExpanded: true,
  theme: "system",
  setPage: (page) => set({ currentPage: page }),
  toggleSidebar: () => set((s) => ({ sidebarExpanded: !s.sidebarExpanded })),
  setTheme: (theme) => set({ theme }),
}));
