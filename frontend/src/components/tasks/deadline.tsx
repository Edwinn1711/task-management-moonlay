import { formatDate, formatDeadline } from "@/lib/dates";
import type { Task } from "@/lib/types";

export function Deadline({ task }: { task: Task }) {
  return (
    <span title={formatDate(task.deadline)} className="whitespace-nowrap">
      <time dateTime={task.deadline} className={task.is_overdue ? "text-danger-ink" : undefined}>
        {formatDeadline(task.deadline)}
      </time>
      {task.is_overdue && (
        <span className="ml-2 rounded bg-danger-soft px-1.5 py-0.5 text-xs font-medium text-danger-ink">
          Overdue
        </span>
      )}
    </span>
  );
}
