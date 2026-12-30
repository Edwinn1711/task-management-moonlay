"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { TASKS_CHANGED } from "@/lib/api";
import type { DashboardSummary } from "@/lib/types";
import { useApi } from "@/lib/use-api";

type Summary = ReturnType<typeof useApi<DashboardSummary>>;

const SummaryContext = createContext<Summary | null>(null);

/** One summary for the menu, the notifications and the dashboard, so they always agree. */
export function SummaryProvider({ children }: { children: ReactNode }) {
  const summary = useApi<DashboardSummary>("/dashboard/summary");
  const { reload } = summary;

  useEffect(() => {
    // Other people change tasks too, so also check when the user comes back.
    window.addEventListener(TASKS_CHANGED, reload);
    window.addEventListener("focus", reload);
    return () => {
      window.removeEventListener(TASKS_CHANGED, reload);
      window.removeEventListener("focus", reload);
    };
  }, [reload]);

  return <SummaryContext value={summary}>{children}</SummaryContext>;
}

export function useSummary(): Summary {
  const summary = useContext(SummaryContext);
  if (!summary) throw new Error("useSummary needs a SummaryProvider");
  return summary;
}
