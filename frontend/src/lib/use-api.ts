"use client";

import { useCallback, useEffect, useState } from "react";
import { api, TASKS_CHANGED } from "./api";

type Result<T> = { key: string; data?: T; error?: unknown };

/**
 * Load data from the API and reload it when the path changes.
 * The previous data stays available while the next request is loading.
 */
export function useApi<T>(path: string) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const key = `${path}#${version}`;

  useEffect(() => {
    const controller = new AbortController();
    api<T>(path, { signal: controller.signal })
      .then((data) => ({ key, data }))
      .catch((error: unknown) => ({ key, error }))
      .then((next) => {
        if (!controller.signal.aborted) setResult(next);
      });
    return () => controller.abort();
  }, [key, path]);

  /** Put a change that the server confirmed into the data, without loading it again. */
  const setData = useCallback(
    (change: (current: T) => T) =>
      setResult((current) =>
        current?.data === undefined ? current : { ...current, data: change(current.data) },
      ),
    [],
  );
  const reload = useCallback(() => setVersion((current) => current + 1), []);
  const loading = result?.key !== key;
  return {
    data: result?.data,
    error: loading ? undefined : result?.error,
    loading,
    reload,
    setData,
  };
}

/** Like useApi, for data about tasks that has to stay current while it is on screen. */
export function useLiveApi<T>(path: string) {
  const result = useApi<T>(path);
  const { reload } = result;

  useEffect(() => {
    // Other people change tasks too, so also check when the user comes back.
    window.addEventListener(TASKS_CHANGED, reload);
    window.addEventListener("focus", reload);
    return () => {
      window.removeEventListener(TASKS_CHANGED, reload);
      window.removeEventListener("focus", reload);
    };
  }, [reload]);

  return result;
}
