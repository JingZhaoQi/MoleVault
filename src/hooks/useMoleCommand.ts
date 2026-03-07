import { useState, useCallback } from "react";

interface MoleCommandState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useMoleCommand<T>(commandFn: () => Promise<T>) {
  const [state, setState] = useState<MoleCommandState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const execute = useCallback(async () => {
    setState({ data: null, loading: true, error: null });
    try {
      const data = await commandFn();
      setState({ data, loading: false, error: null });
      return data;
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err);
      setState({ data: null, loading: false, error });
      throw err;
    }
  }, [commandFn]);

  return { ...state, execute };
}
