"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { Deadline } from "@/components/tasks/deadline";
import { useSummary } from "./summary-provider";

/** Bell with the unfinished tasks that are overdue or due today. */
export function Notifications() {
  const { data, error } = useSummary();
  const popover = useRef<HTMLDivElement>(null);
  const close = () => popover.current?.hidePopover();

  const tasks = data?.attention_tasks ?? [];
  const total = data?.attention_total ?? 0;
  const hidden = total - tasks.length;

  return (
    <>
      <button
        type="button"
        popoverTarget="notifications"
        aria-label={`Notifications: ${total} overdue or due today`}
        className="relative flex size-11 items-center justify-center rounded-control bg-white shadow-panel transition hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
      >
        <Bell className="size-5" aria-hidden />
        {total > 0 && (
          <span
            // A new number plays the entrance again
            key={total}
            aria-hidden
            className="absolute -top-1 -right-1 flex h-5 min-w-5 scale-100 transition-transform duration-500 ease-out-quint starting:scale-0 items-center justify-center rounded-full bg-danger-ink px-1 text-[11px] font-bold text-white tabular-nums ring-2 ring-canvas"
          >
            {total > 99 ? "99+" : total}
          </span>
        )}
      </button>
      <div
        ref={popover}
        id="notifications"
        popover="auto"
        className="fixed inset-auto top-19 right-4 m-0 max-h-[70dvh] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto rounded-panel bg-white p-2 text-ink shadow-overlay sm:right-6 lg:right-8"
      >
        <h2 className="px-3 py-2.5 text-base font-bold">Overdue and due today</h2>
        {tasks.length > 0 ? (
          <ul>
            {tasks.map((task) => (
              <li key={task.id}>
                <Link
                  href={`/tasks/${task.id}`}
                  onClick={close}
                  className="block rounded-control px-3 py-2.5 transition-colors hover:bg-canvas"
                >
                  <span className="block truncate font-semibold">{task.title}</span>
                  <span className="mt-1 flex items-center justify-between gap-3 text-[13px]">
                    <span className="truncate text-muted">{task.assignee.name}</span>
                    <Deadline task={task} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-3 pb-3 leading-6 text-muted">
            {error ? "Notifications didn't load." : "Nothing is overdue or due today."}
          </p>
        )}
        {hidden > 0 && (
          <Link
            href="/tasks"
            onClick={close}
            className="block rounded-control px-3 py-2.5 font-semibold transition-colors hover:bg-canvas"
          >
            {hidden} more in All Tasks
          </Link>
        )}
      </div>
    </>
  );
}
