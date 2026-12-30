import { formatDate, formatDeadline } from "@/lib/dates";
import type { Task } from "@/lib/types";

export function Deadline({ task }: { task: Pick<Task, "deadline" | "is_overdue"> }) {
  return (
    <span title={formatDate(task.deadline)} className="whitespace-nowrap">
      <time dateTime={task.deadline} className={task.is_overdue ? "font-medium text-danger-ink" : undefined}>
        {formatDeadline(task.deadline)}
      </time>
      {task.is_overdue && (
        <span className="ml-2 rounded-full bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger-ink">
          Overdue
        </span>
      )}
    </span>
  );
}
