import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import type { User } from "./types";

export const TOKEN_COOKIE = "taskflow_token";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";

/** Call the FastAPI backend, adding the token from the httpOnly cookie. */
export async function backendFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(`${BACKEND_URL}/api${path}`, { ...init, headers, cache: "no-store" });
}

export function backendUnavailable() {
  return Response.json(
    {
      detail: "Can't reach the TaskFlow server. Check that the backend is running.",
      errors: [],
    },
    { status: 502 },
  );
}

/**
 * The signed-in user, or null when the token is missing or no longer valid.
 * Asked once per request, however many layouts and pages need it.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  if (!(await cookies()).has(TOKEN_COOKIE)) return null;
  const response = await backendFetch("/auth/me");
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Backend returned ${response.status}`);
  return response.json();
});
