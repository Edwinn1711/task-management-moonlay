import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import type { Task } from "@/lib/types";
import { Deadline } from "./deadline";
import { StatusBadge } from "./status";

/** A task in a list, opening its details. */
export function TaskRow({ task }: { task: Task }) {
  return (
    <Link
      href={`/tasks/${task.id}`}
      className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-canvas sm:px-6"
    >
      <Avatar name={task.assignee.name} size="md" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{task.title}</span>
        <span className="block truncate text-[13px] text-muted">{task.assignee.name}</span>
      </span>
      <span className="flex flex-col items-end gap-1 text-[13px] tabular-nums">
        <StatusBadge status={task.status} />
        <Deadline task={task} />
      </span>
    </Link>
  );
}
