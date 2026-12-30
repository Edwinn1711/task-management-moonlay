"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { DashboardSummary } from "@/lib/types";
import { useLiveApi } from "@/lib/use-api";

type Summary = ReturnType<typeof useLiveApi<DashboardSummary>>;

const SummaryContext = createContext<Summary | null>(null);

/** One summary for the menu, the notifications and the dashboard, so they always agree. */
export function SummaryProvider({ children }: { children: ReactNode }) {
  const summary = useLiveApi<DashboardSummary>("/dashboard/summary");
  return <SummaryContext value={summary}>{children}</SummaryContext>;
}

export function useSummary(): Summary {
  const summary = useContext(SummaryContext);
  if (!summary) throw new Error("useSummary needs a SummaryProvider");
  return summary;
}
