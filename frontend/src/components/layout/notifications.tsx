"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Deadline } from "@/components/tasks/deadline";
import { TASKS_CHANGED } from "@/lib/api";
import type { DashboardSummary } from "@/lib/types";
import { useApi } from "@/lib/use-api";

/** Bell with the unfinished tasks that are overdue or due today. */
export function Notifications() {
  const { data, error, reload } = useApi<DashboardSummary>("/dashboard/summary");
  const popover = useRef<HTMLDivElement>(null);
  const close = () => popover.current?.hidePopover();

  useEffect(() => {
    // Other people change tasks too, so also check when the user comes back.
    window.addEventListener(TASKS_CHANGED, reload);
    window.addEventListener("focus", reload);
    return () => {
      window.removeEventListener(TASKS_CHANGED, reload);
      window.removeEventListener("focus", reload);
    };
  }, [reload]);

  const tasks = data?.attention_tasks ?? [];
  const total = data?.attention_total ?? 0;
  const hidden = total - tasks.length;

  return (
    <>
      <button
        type="button"
        popoverTarget="notifications"
        aria-label={`Notifications: ${total} overdue or due today`}
        className="relative flex size-9 items-center justify-center rounded-control text-muted transition-colors hover:bg-canvas hover:text-ink"
      >
        <Bell className="size-4.5" aria-hidden />
        {total > 0 && (
          <span
            aria-hidden
            className="absolute top-0.5 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger-ink px-1 text-[10px] font-semibold text-white tabular-nums ring-2 ring-white"
          >
            {total > 99 ? "99+" : total}
          </span>
        )}
      </button>
      <div
        ref={popover}
        id="notifications"
        popover="auto"
        className="fixed inset-auto top-13 right-4 m-0 max-h-[70dvh] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-panel border border-line bg-white p-1.5 text-ink shadow-overlay sm:right-6 lg:right-8"
      >
        <h2 className="px-2.5 py-2 font-semibold">Overdue and due today</h2>
        {tasks.length > 0 ? (
          <ul>
            {tasks.map((task) => (
              <li key={task.id}>
                <Link
                  href={`/tasks/${task.id}`}
                  onClick={close}
                  className="block rounded-control px-2.5 py-2 hover:bg-canvas"
                >
                  <span className="block truncate font-medium">{task.title}</span>
                  <span className="mt-1 flex items-center justify-between gap-3 text-[13px]">
                    <span className="truncate text-muted">{task.assignee.name}</span>
                    <Deadline task={task} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-2.5 pb-3 leading-6 text-muted">
            {error ? "Notifications didn't load." : "Nothing is overdue or due today."}
          </p>
        )}
        {hidden > 0 && (
          <Link
            href="/tasks"
            onClick={close}
            className="block rounded-control px-2.5 py-2 font-medium text-primary hover:bg-canvas"
          >
            {hidden} more in All Tasks
          </Link>
        )}
      </div>
    </>
  );
}
