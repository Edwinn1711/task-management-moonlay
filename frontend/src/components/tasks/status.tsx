"use client";

import { ChevronDown, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/toast";
import { api, errorMessage } from "@/lib/api";
import { STATUS_LABELS, STATUSES, type Task, type TaskStatus } from "@/lib/types";

const DOT: Record<TaskStatus, string> = {
  todo: "bg-todo",
  in_progress: "bg-progress",
  done: "bg-done",
};
const BADGE: Record<TaskStatus, string> = {
  todo: "bg-todo-soft text-todo-ink",
  in_progress: "bg-progress-soft text-progress-ink",
  done: "bg-done-soft text-done-ink",
};

export function StatusDot({ status }: { status: TaskStatus }) {
  return <span className={`block size-2 shrink-0 rounded-full ${DOT[status]}`} aria-hidden />;
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-control px-2 text-xs font-medium whitespace-nowrap ${BADGE[status]}`}
    >
      <StatusDot status={status} />
      {STATUS_LABELS[status]}
    </span>
  );
}

export function StatusOptions() {
  return STATUSES.map((status) => (
    <option key={status} value={status}>
      {STATUS_LABELS[status]}
    </option>
  ));
}

type Props = { task: Task; onChanged: (task: Task) => void };

/** Status badge that is also the control for changing it. Saves right away. */
export function StatusSelect({ task, onChanged }: Props) {
  const showToast = useToast();
  const [pending, setPending] = useState<TaskStatus | null>(null);
  const status = pending ?? task.status;

  async function change(next: TaskStatus) {
    setPending(next);
    try {
      const updated = await api<Task>(`/tasks/${task.id}/status`, {
        method: "PATCH",
        body: { status: next },
      });
      showToast("success", `Status changed to ${STATUS_LABELS[next]}`);
      onChanged(updated);
    } catch (error) {
      showToast("error", errorMessage(error));
    }
    setPending(null);
  }

  return (
    <span className={`relative inline-flex items-center rounded-control ${BADGE[status]}`}>
      <span className="pointer-events-none absolute left-2.5">
        <StatusDot status={status} />
      </span>
      <select
        aria-label={`Status of ${task.title}`}
        value={status}
        disabled={pending !== null}
        onChange={(event) => change(event.target.value as TaskStatus)}
        className="h-7 w-33 appearance-none rounded-control bg-transparent pr-7 pl-6 text-[13px] font-medium"
      >
        <StatusOptions />
      </select>
      {pending ? (
        <LoaderCircle
          className="pointer-events-none absolute right-2 size-3.5 animate-spin"
          aria-hidden
        />
      ) : (
        <ChevronDown className="pointer-events-none absolute right-2 size-3.5" aria-hidden />
      )}
    </span>
  );
}
