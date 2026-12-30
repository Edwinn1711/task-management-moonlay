"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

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

  /** Show data the server returned from a change, without loading it again. */
  const setData = (data: T) => setResult({ key, data });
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
