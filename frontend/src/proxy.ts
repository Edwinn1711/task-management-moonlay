import { type NextRequest, NextResponse } from "next/server";

/**
 * Refuse changes that a page on another origin asks for with the user's cookie.
 * The cookie is SameSite=Lax, but other ports on the same host count as the same site.
 */
export function proxy(request: NextRequest) {
  const reads = request.method === "GET" || request.method === "HEAD";
  // Browsers always send this header with a change. Tools like curl don't, and have no cookie to abuse.
  const origin = request.headers.get("origin");
  if (reads || !origin || isOwnOrigin(origin, request.headers.get("host"))) {
    return NextResponse.next();
  }
  return NextResponse.json(
    { detail: "Requests from other websites are not allowed", errors: [] },
    { status: 403 },
  );
}

function isOwnOrigin(origin: string, host: string | null) {
  // A page without an origin of its own, such as a sandboxed frame, sends "null".
  return URL.canParse(origin) && new URL(origin).host === host;
}

export const config = { matcher: "/api/:path*" };
