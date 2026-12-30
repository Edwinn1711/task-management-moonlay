import type { NextRequest } from "next/server";
import { startSession } from "@/lib/start-session";

export function POST(request: NextRequest) {
  return startSession(request, "/auth/register");
}
