import { useEffect, useState } from "react";

type Resource<T> = { data: T | null; error: string; loading: boolean };

export function useResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [state, setState] = useState<Resource<T>>({
    data: null,
    error: "",
    loading: true,
  });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    // Start work in a microtask so effect cleanup can cancel stale requests,
    // including the initial StrictMode effect, before committing state.
    void Promise.resolve().then(async () => {
      if (controller.signal.aborted) return;
      setState({ data: null, error: "", loading: true });
      try {
        const data = await load(controller.signal);
        if (!controller.signal.aborted)
          setState({ data, error: "", loading: false });
      } catch (error) {
        if (!controller.signal.aborted)
          setState({
            data: null,
            error:
              error instanceof Error
                ? error.message
                : "Something went wrong. Please try again.",
            loading: false,
          });
      }
    });
    return () => controller.abort();
  }, [load, attempt]);
  return { ...state, retry: () => setAttempt((value) => value + 1) };
}
