import { create } from "zustand";
import { api } from "@/lib/tauri";

export interface ProcessEntry {
  pid: number;
  ppid: number;
  user: string;
  cpu: number;
  mem: number;
  rss: number;
  name: string;
}

interface ProcessState {
  processes: ProcessEntry[];
  loading: boolean;
  killing: number | null; // pid being killed
  error: string | null;
  search: string;
  sortBy: "cpu" | "mem" | "name" | "pid";
  sortOrder: "asc" | "desc";
  refresh: () => Promise<void>;
  kill: (pid: number, force: boolean) => Promise<void>;
  setSearch: (s: string) => void;
  toggleSort: (field: "cpu" | "mem" | "name" | "pid") => void;
}

export const useProcessStore = create<ProcessState>((set, get) => ({
  processes: [],
  loading: false,
  killing: null,
  error: null,
  search: "",
  sortBy: "cpu",
  sortOrder: "desc",
  refresh: async () => {
    set({ loading: true, error: null });
    try {
      const procs = await api.process.list();
      set({ processes: procs, loading: false });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loading: false });
    }
  },
  kill: async (pid, force) => {
    set({ killing: pid, error: null });
    try {
      await api.process.kill(pid, force);
      // Refresh after kill
      await get().refresh();
      set({ killing: null });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), killing: null });
    }
  },
  setSearch: (s) => set({ search: s }),
  toggleSort: (field) => set((state) => ({
    sortBy: field,
    sortOrder: state.sortBy === field && state.sortOrder === "desc" ? "asc" : "desc",
  })),
}));
