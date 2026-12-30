/** Error reported by the API, with a message per invalid field. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

/** Sent on `window` after a task was created, changed or deleted. */
export const TASKS_CHANGED = "taskflow:tasks-changed";

type Options = { method?: string; body?: unknown; signal?: AbortSignal };

/** Call the API from the browser. Throws ApiError when it does not succeed. */
export async function api<T = void>(path: string, options: Options = {}): Promise<T> {
  const { method = "GET", body, signal } = options;
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError("Connection lost. Check your network and try again.", 0);
  }

  if (response.ok && method !== "GET" && path.startsWith("/tasks")) {
    window.dispatchEvent(new Event(TASKS_CHANGED));
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (response.ok) return data;

  if (response.status === 401 && path !== "/auth/login") {
    // The session ended. This runs outside React, so there is no router here.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  }
  const fields = Object.fromEntries(
    (data?.errors ?? []).map((e: { field: string; message: string }) => [e.field, e.message]),
  );
  throw new ApiError(
    data?.detail ?? "Something went wrong. Try again.",
    response.status,
    fields,
  );
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : "Something went wrong. Try again.";
}
