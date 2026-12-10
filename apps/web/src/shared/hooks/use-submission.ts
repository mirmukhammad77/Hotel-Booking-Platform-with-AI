import { useCallback, useEffect, useRef, useState } from "react";
import type { SubmitEvent } from "react";

export function useSubmission<K extends string>(
  validate: () => Partial<Record<K, string>>,
  save: (signal: AbortSignal) => Promise<void>,
) {
  const [errors, setErrors] = useState<Partial<Record<K, string>>>({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const active = useRef<AbortController | null>(null);
  const alert = useCallback((element: HTMLDivElement | null) => {
    element?.focus();
  }, []);
  useEffect(() => () => active.current?.abort(), []);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active.current) return;
    const nextErrors = validate();
    setErrors(nextErrors);
    setError("");
    if (Object.keys(nextErrors).length) {
      const field = event.currentTarget.elements.namedItem(
        Object.keys(nextErrors)[0],
      );
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    try {
      await save(controller.signal);
    } catch (error) {
      if (!controller.signal.aborted)
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
        );
    } finally {
      active.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }
  return {
    errors,
    error,
    pending,
    alert,
    submit,
    clearError: (key: K) => {
      setErrors((previous) => ({ ...previous, [key]: undefined }));
      setError("");
    },
  };
}
