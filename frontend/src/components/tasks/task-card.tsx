import { Check, Play, RotateCcw, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import type { BoardTask, TaskStatus } from "@/lib/types";
import { Deadline } from "./deadline";

// The button on a card, for people who don't drag: keyboard, screen reader, or one thumb
const NEXT: Record<TaskStatus, { status: TaskStatus; label: string; icon: LucideIcon }> = {
  todo: { status: "in_progress", label: "Start", icon: Play },
  in_progress: { status: "done", label: "Finish", icon: Check },
  done: { status: "todo", label: "Reopen", icon: RotateCcw },
};

/** Colour of the surface around cards with this status */
export const COLUMN_COLOR: Record<TaskStatus, string> = {
  todo: "bg-todo-soft",
  in_progress: "bg-progress-soft",
  done: "bg-done-soft",
};

type Props = {
  /** Without an assignee or deadline while a new task is being filled in */
  task: Omit<BoardTask, "id" | "assignee"> & { assignee: { name: string } | null };
  /** Where the title leads, if it leads anywhere */
  href?: string;
  /** Shows the button to the next status */
  onMove?: (status: TaskStatus) => void;
};

export function TaskCard({ task, href, onMove }: Props) {
  const next = NEXT[task.status];
  return (
    <div className="rounded-control bg-white p-3.5 shadow-panel">
      <p className="font-semibold wrap-anywhere">
        {href ? (
          <Link href={href} draggable={false} className="underline-offset-4 hover:underline">
            {task.title}
          </Link>
        ) : (
          task.title
        )}
      </p>
      <p className="mt-1 text-[13px] text-muted">
        {task.deadline ? <Deadline task={task} /> : "No deadline yet"}
      </p>
      {/* On a narrow card the button moves below the name, so the name stays readable */}
      <div className="mt-3 flex min-h-8 flex-wrap items-center gap-2">
        <span className="flex min-w-0 flex-1 basis-32 items-center gap-2 text-[13px] text-muted">
          {task.assignee && <Avatar name={task.assignee.name} />}
          <span className="truncate">{task.assignee?.name ?? "No assignee yet"}</span>
        </span>
        {onMove && (
          <button
            type="button"
            onClick={() => onMove(next.status)}
            aria-label={`${next.label}: ${task.title}`}
            className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-canvas px-3 text-[13px] font-semibold transition hover:bg-sun active:scale-95"
          >
            <next.icon className="size-3.5" aria-hidden />
            {next.label}
          </button>
        )}
      </div>
    </div>
  );
}
