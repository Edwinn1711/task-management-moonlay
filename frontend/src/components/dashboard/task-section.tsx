import Link from "next/link";
import { TaskRow } from "@/components/tasks/task-row";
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
    <section className="panel min-w-0 overflow-hidden pb-2">
      <div className="flex items-center justify-between gap-4 px-5 pt-5 pb-2 sm:px-6">
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
        <Link
          href={viewAllHref}
          aria-label={`View all tasks: ${title}`}
          className="rounded-md font-semibold underline-offset-4 hover:underline"
        >
          View all
        </Link>
      </div>
      {tasks.length === 0 ? (
        <p className="px-5 py-8 text-center text-muted">{emptyText}</p>
      ) : (
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskRow task={task} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
