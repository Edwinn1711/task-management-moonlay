"use client";

import { Eye, Pencil, Trash2, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/message";
import type { Task } from "@/lib/types";
import { Deadline } from "./deadline";
import { StatusSelect } from "./status";

// The description is left out on small screens to keep the status in view.
const COLUMNS = [
  { label: "Task title", className: "lg:w-[22%]" },
  { label: "Description", className: "hidden lg:table-cell" },
  { label: "Status", className: "w-40" },
  { label: "Deadline", className: "w-46" },
  { label: "Assignee", className: "w-44" },
  { label: "Actions", className: "w-32" },
];

const ACTION =
  "flex size-8 items-center justify-center rounded-control text-muted transition-colors";

function ActionLink({ href, label, icon: Icon }: { href: string; label: string; icon: LucideIcon }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={`${ACTION} hover:bg-slate-100 hover:text-ink`}
    >
      <Icon className="size-4" aria-hidden />
    </Link>
  );
}

type Props = {
  /** Undefined while the first page is loading */
  tasks: Task[] | undefined;
  onChanged: () => void;
  onDelete: (task: Task) => void;
};

export function TaskTable({ tasks, onChanged, onDelete }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] lg:min-w-[980px] table-fixed text-left">
        <thead>
          <tr className="border-b border-line bg-canvas text-[13px] text-muted">
            {COLUMNS.map(({ label, className }) => (
              <th key={label} scope="col" className={`px-4 py-2.5 font-medium ${className}`}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tasks?.map((task) => (
            <tr
              key={task.id}
              className="border-b border-line transition-colors last:border-0 hover:bg-canvas"
            >
              <td className="px-4 py-3">
                <Link
                  href={`/tasks/${task.id}`}
                  title={task.title}
                  className="block truncate font-medium hover:text-primary"
                >
                  {task.title}
                </Link>
              </td>
              <td className="hidden px-4 py-3 text-muted lg:table-cell">
                <span className="block truncate">{task.description ?? "No description"}</span>
              </td>
              <td className="px-4 py-3">
                <StatusSelect task={task} onChanged={onChanged} />
              </td>
              <td className="px-4 py-3 tabular-nums">
                <Deadline task={task} />
              </td>
              <td className="px-4 py-3">
                <span className="flex items-center gap-2">
                  <Avatar name={task.assignee.name} />
                  <span className="truncate">{task.assignee.name}</span>
                </span>
              </td>
              <td className="px-4 py-2">
                <span className="-ml-2 flex">
                  <ActionLink
                    href={`/tasks/${task.id}`}
                    label={`View ${task.title}`}
                    icon={Eye}
                  />
                  <ActionLink
                    href={`/tasks/${task.id}?edit=1`}
                    label={`Edit ${task.title}`}
                    icon={Pencil}
                  />
                  <button
                    type="button"
                    onClick={() => onDelete(task)}
                    aria-label={`Delete ${task.title}`}
                    title={`Delete ${task.title}`}
                    className={`${ACTION} hover:bg-danger-soft hover:text-danger-ink`}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </span>
              </td>
            </tr>
          )) ??
            Array.from({ length: 8 }, (_, row) => (
              <tr key={row} className="border-b border-line last:border-0">
                {COLUMNS.map(({ label, className }) => (
                  <td key={label} className={`px-4 py-4.5 ${className}`}>
                    <Skeleton className="h-4 w-3/4" />
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
