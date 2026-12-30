import type { NextRequest } from "next/server";
import { backendFetch, backendUnavailable } from "@/lib/backend";

/** Pass every other /api request on to the backend with the user's token. */
async function forward(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const target = "/" + path.map(encodeURIComponent).join("/") + request.nextUrl.search;
  const body = await request.text();
  try {
    const response = await backendFetch(target, {
      method: request.method,
      headers: { "Content-Type": "application/json" },
      body: body || undefined,
    });
    return new Response(response.status === 204 ? null : await response.text(), {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return backendUnavailable();
  }
}

export {
  forward as GET,
  forward as POST,
  forward as PUT,
  forward as PATCH,
  forward as DELETE,
};
