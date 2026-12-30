"use client";

import { Eye, Pencil, Trash2, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/message";
import type { Task } from "@/lib/types";
import { Deadline } from "./deadline";
import { StatusSelect } from "./status";

const COLUMNS = [
  { label: "Task", className: "" },
  { label: "Status", className: "w-40" },
  { label: "Deadline", className: "w-46" },
  { label: "Assignee", className: "w-44" },
  { label: "Actions", className: "w-36" },
];

const ACTION =
  "flex size-9 items-center justify-center rounded-control text-muted transition-colors";

function ActionLink({ href, label, icon: Icon }: { href: string; label: string; icon: LucideIcon }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={`${ACTION} hover:bg-canvas hover:text-ink`}
    >
      <Icon className="size-4" aria-hidden />
    </Link>
  );
}

type RowActionsProps = { task: Task; onDelete: (task: Task) => void };

function RowActions({ task, onDelete }: RowActionsProps) {
  return (
    <span className="-ml-2 flex">
      <ActionLink href={`/tasks/${task.id}`} label={`View ${task.title}`} icon={Eye} />
      <ActionLink href={`/tasks/${task.id}?edit=1`} label={`Edit ${task.title}`} icon={Pencil} />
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
  );
}

function Title({ task }: { task: Task }) {
  return (
    <>
      <Link
        href={`/tasks/${task.id}`}
        title={task.title}
        className="block truncate font-semibold underline-offset-4 hover:underline"
      >
        {task.title}
      </Link>
      {task.description && (
        <p className="mt-0.5 truncate text-[13px] text-muted">{task.description}</p>
      )}
    </>
  );
}

function Assignee({ task }: { task: Task }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar name={task.assignee.name} />
      <span className="truncate">{task.assignee.name}</span>
    </span>
  );
}

type Props = {
  /** Undefined while the first page is loading */
  tasks: Task[] | undefined;
  onChanged: (task: Task) => void;
  onDelete: (task: Task) => void;
};

/** The same tasks as a table where it fits, and as cards where it would be cut off. */
export function TaskTable({ tasks, onChanged, onDelete }: Props) {
  return (
    <div className="@container">
      <ul className="grid gap-3 p-3 @xl:grid-cols-2 @min-[860px]:hidden">
        {tasks?.map((task) => (
          <li key={task.id} className="min-w-0 rounded-[14px] bg-canvas p-4">
            <Title task={task} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <StatusSelect task={task} onChanged={onChanged} />
              <span className="text-[13px] tabular-nums">
                <Deadline task={task} />
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3 text-[13px]">
              <Assignee task={task} />
              <RowActions task={task} onDelete={onDelete} />
            </div>
          </li>
        )) ?? Array.from({ length: 6 }, (_, card) => <Skeleton key={card} className="h-36" />)}
      </ul>
      <table className="w-full table-fixed text-left @max-[860px]:hidden">
        <thead>
          <tr className="border-b border-line text-[13px] text-muted">
            {COLUMNS.map(({ label, className }) => (
              <th key={label} scope="col" className={`px-5 py-3.5 font-semibold ${className}`}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tasks?.map((task) => (
            <tr
              key={task.id}
              className="border-b border-line transition-colors last:border-0 hover:bg-canvas/60"
            >
              <td className="px-5 py-3.5">
                <Title task={task} />
              </td>
              <td className="px-5 py-3.5">
                <StatusSelect task={task} onChanged={onChanged} />
              </td>
              <td className="px-5 py-3.5 tabular-nums">
                <Deadline task={task} />
              </td>
              <td className="px-5 py-3.5">
                <Assignee task={task} />
              </td>
              <td className="px-5 py-2">
                <RowActions task={task} onDelete={onDelete} />
              </td>
            </tr>
          )) ??
            Array.from({ length: 8 }, (_, row) => (
              <tr key={row} className="border-b border-line last:border-0">
                {COLUMNS.map(({ label, className }) => (
                  <td key={label} className={`px-5 py-6 ${className}`}>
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
