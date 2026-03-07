import { create } from "zustand";
import type { MetricsSnapshot } from "@/lib/types";

interface StatusState {
  metrics: MetricsSnapshot | null;
  loading: boolean;
  error: string | null;
  setMetrics: (m: MetricsSnapshot) => void;
  setError: (e: string | null) => void;
}

export const useStatusStore = create<StatusState>((set) => ({
  metrics: null,
  loading: true,
  error: null,
  setMetrics: (m) => set({ metrics: m, loading: false, error: null }),
  setError: (e) => set({ error: e, loading: false }),
}));
