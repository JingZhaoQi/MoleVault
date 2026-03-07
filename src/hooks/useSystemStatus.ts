import { useState, useEffect, useRef } from "react";
import { api } from "../lib/tauri";
import type { MetricsSnapshot } from "../lib/types";

export function useSystemStatus(interval = 1000) {
  const [status, setStatus] = useState<MetricsSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<number>(0);

  useEffect(() => {
    const poll = async () => {
      try {
        const data = await api.status.get();
        setStatus(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    };

    poll();
    intervalRef.current = window.setInterval(poll, interval);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [interval]);

  return { status, error };
}
