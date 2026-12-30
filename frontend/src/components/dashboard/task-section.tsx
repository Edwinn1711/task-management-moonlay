import Link from "next/link";
import { Deadline } from "@/components/tasks/deadline";
import { StatusBadge } from "@/components/tasks/status";
import { Avatar } from "@/components/ui/avatar";
import type { Task } from "@/lib/types";

type Props = {
  title: string;
  tasks: Task[];
  emptyText: string;
  /** The full list in the same order */
  viewAllHref: string;
};

export function TaskSection({ title, tasks, emptyText, viewAllHref }: Props) {
  return (
    <section className="min-w-0 rounded-panel border border-line bg-white">
      <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3">
        <h2 className="font-semibold">{title}</h2>
        <Link
          href={viewAllHref}
          aria-label={`View all tasks: ${title}`}
          className="font-medium text-primary hover:text-primary-dark"
        >
          View all
        </Link>
      </div>
      {tasks.length === 0 ? (
        <p className="px-4 py-8 text-center text-muted">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-line">
          {tasks.map((task) => (
            <li key={task.id}>
              <Link
                href={`/tasks/${task.id}`}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-canvas"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{task.title}</span>
                  <span className="mt-1 flex items-center gap-2 text-[13px] text-muted">
                    <Avatar name={task.assignee.name} />
                    <span className="truncate">{task.assignee.name}</span>
                  </span>
                </span>
                <span className="flex flex-col items-end gap-1.5 text-[13px] tabular-nums">
                  <StatusBadge status={task.status} />
                  <Deadline task={task} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
