import "server-only";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { backendFetch, backendUnavailable, TOKEN_COOKIE } from "./backend";

/** Sign in or register, and keep the token in a cookie that browser JavaScript cannot read. */
export async function startSession(request: NextRequest, path: "/auth/login" | "/auth/register") {
  const input = await request.json().catch(() => null);
  let response: Response;
  try {
    response = await backendFetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    return backendUnavailable();
  }

  const body = await response.json();
  if (!response.ok) return Response.json(body, { status: response.status });

  (await cookies()).set(TOKEN_COOKIE, body.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    // Without "Remember me" the cookie ends with the browser session.
    maxAge: input.remember_me ? body.expires_in : undefined,
  });
  return Response.json({ user: body.user }, { status: response.status });
}
