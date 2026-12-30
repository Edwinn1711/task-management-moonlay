"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { TaskRow } from "@/components/tasks/task-row";
import { Button } from "@/components/ui/button";
import { DayStrip } from "@/components/ui/day-strip";
import { Skeleton } from "@/components/ui/message";
import { errorMessage } from "@/lib/api";
import { addDays, formatDate, formatDeadline, formatMonthDay, mondayOf, todayIso } from "@/lib/dates";
import type { TaskPage } from "@/lib/types";
import { useLiveApi } from "@/lib/use-api";

// The most the API returns at once
const MAX_TASKS = 100;

type WeekProps = { monday: string; selected: string; onSelect: (day: string) => void };

function Week({ monday, selected, onSelect }: WeekProps) {
  const query = new URLSearchParams({
    due_from: monday,
    due_to: addDays(monday, 6),
    page_size: String(MAX_TASKS),
  });
  const { data, error, reload } = useLiveApi<TaskPage>(`/tasks?${query}`);
  const counts: Record<string, number> = {};
  for (const task of data?.items ?? []) counts[task.deadline] = (counts[task.deadline] ?? 0) + 1;
  const due = data?.items.filter((task) => task.deadline === selected) ?? [];

  function renderList() {
    if (error) {
      return (
        <div className="flex flex-col items-center gap-3 px-5 py-8 text-center text-muted">
          <p>{errorMessage(error)}</p>
          <Button variant="secondary" onClick={reload}>
            Try again
          </Button>
        </div>
      );
    }
    if (!data) {
      return (
        <div aria-busy="true" className="space-y-3 px-5 py-3 sm:px-6">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      );
    }
    if (due.length === 0) {
      return (
        <p className="px-5 py-12 text-center text-muted">
          Nothing is due {dayInSentence(selected)}.
        </p>
      );
    }
    return (
      <ul
        key={selected}
        className="transition duration-300 ease-out-quint starting:translate-y-2 starting:opacity-0"
      >
        {due.map((task) => (
          <li key={task.id}>
            <TaskRow task={task} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <>
      <div className="mt-4 px-3 sm:px-4">
        <DayStrip
          days={Array.from({ length: 7 }, (_, index) => addDays(monday, index))}
          today={todayIso()}
          selected={selected}
          counts={counts}
          onSelect={onSelect}
        />
      </div>
      <div className="mt-3 max-h-88 min-h-40 overflow-y-auto border-t border-line py-2" aria-live="polite">
        {renderList()}
      </div>
      {data && data.total > data.items.length && (
        <p className="border-t border-line px-5 py-3 text-[13px] text-muted sm:px-6">
          Showing the first {MAX_TASKS} of {data.total} tasks this week.
        </p>
      )}
    </>
  );
}

/** "today", "tomorrow", or "on Jan 2, 2027" */
function dayInSentence(day: string): string {
  const label = formatDeadline(day);
  return label === formatDate(day) ? `on ${label}` : label.toLowerCase();
}

/** The week's deadlines, one day at a time. */
export function WeekCalendar() {
  const today = todayIso();
  const [selected, setSelected] = useState(today);
  const monday = mondayOf(selected);

  return (
    <section aria-labelledby="calendar-title" className="panel min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 px-5 pt-5 sm:px-6">
        <div className="mr-auto">
          <h2 id="calendar-title" className="text-lg font-bold tracking-tight">
            Deadlines by day
          </h2>
          <p className="text-[13px] text-muted tabular-nums">
            {formatMonthDay(monday)} to {formatMonthDay(addDays(monday, 6))}
          </p>
        </div>
        {selected !== today && (
          <button
            type="button"
            onClick={() => setSelected(today)}
            className="h-10 rounded-control px-3 font-semibold transition-colors hover:bg-canvas"
          >
            Today
          </button>
        )}
        {[
          { label: "Previous week", days: -7, icon: ChevronLeft },
          { label: "Next week", days: 7, icon: ChevronRight },
        ].map(({ label, days, icon: Icon }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            onClick={() => setSelected(addDays(selected, days))}
            className="flex size-10 items-center justify-center rounded-control bg-canvas transition hover:bg-line active:scale-95"
          >
            <Icon className="size-5" aria-hidden />
          </button>
        ))}
      </div>
      {/* A new key drops the tasks of the week before, so its dots never show under these days */}
      <Week key={monday} monday={monday} selected={selected} onSelect={setSelected} />
    </section>
  );
}
