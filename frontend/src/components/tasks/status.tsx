"use client";

import {
  ChevronDown,
  CircleCheck,
  CircleDashed,
  LoaderCircle,
  Timer,
  type LucideIcon,
} from "lucide-react";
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
      className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap ${BADGE[status]}`}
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

const STEP: Record<TaskStatus, { icon: LucideIcon; active: string }> = {
  todo: { icon: CircleDashed, active: "bg-[#cfe3ff] text-todo-ink" },
  in_progress: { icon: Timer, active: "bg-sun text-coal" },
  done: { icon: CircleCheck, active: "bg-[#cdebc6] text-done-ink" },
};

type StepsProps = {
  status: TaskStatus;
  onChange: (status: TaskStatus) => void;
  pending?: TaskStatus | null;
};

/** The three stages of a task next to each other. Press one to move the task there. */
export function StatusSteps({ status, onChange, pending = null }: StepsProps) {
  return (
    <div role="group" aria-label="Status" className="grid grid-cols-3 gap-1.5 rounded-panel bg-canvas p-1.5">
      {STATUSES.map((step) => {
        const { icon, active } = STEP[step];
        const Icon = step === pending ? LoaderCircle : icon;
        return (
          <button
            key={step}
            type="button"
            aria-pressed={step === status}
            disabled={pending !== null}
            onClick={() => step !== status && onChange(step)}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-[14px] px-2 py-2 font-semibold transition duration-300 active:scale-[0.97] max-sm:flex-col max-sm:gap-1 max-sm:text-[13px] ${step === status ? `shadow-panel ${active}` : "text-muted hover:bg-white hover:text-ink"}`}
          >
            <Icon
              className={`size-5 shrink-0 ${step === pending ? "animate-spin" : ""}`}
              aria-hidden
            />
            {STATUS_LABELS[step]}
          </button>
        );
      })}
    </div>
  );
}

type Props = { task: Task; onChanged: (task: Task) => void };

/** Saves a new status right away. `status` already shows it while the server is working. */
export function useStatusChange({ task, onChanged }: Props) {
  const showToast = useToast();
  const [pending, setPending] = useState<TaskStatus | null>(null);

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

  return { status: pending ?? task.status, pending, change };
}

/** Status badge that is also the control for changing it. */
export function StatusSelect(props: Props) {
  const { task } = props;
  const { status, pending, change } = useStatusChange(props);

  return (
    <span className={`relative inline-flex items-center rounded-full ${BADGE[status]}`}>
      <span className="pointer-events-none absolute left-3">
        <StatusDot status={status} />
      </span>
      <select
        aria-label={`Status of ${task.title}`}
        value={status}
        disabled={pending !== null}
        onChange={(event) => change(event.target.value as TaskStatus)}
        className="h-8 w-34 rounded-full bg-transparent pr-7 pl-6.5 text-[13px] font-semibold"
      >
        <StatusOptions />
      </select>
      {pending ? (
        <LoaderCircle
          className="pointer-events-none absolute right-2.5 size-3.5 animate-spin"
          aria-hidden
        />
      ) : (
        <ChevronDown className="pointer-events-none absolute right-2.5 size-3.5" aria-hidden />
      )}
    </span>
  );
}
