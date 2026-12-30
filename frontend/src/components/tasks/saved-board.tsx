"use client";

import { useState } from "react";
import { Skeleton } from "@/components/ui/message";
import { useToast } from "@/components/ui/toast";
import { api, errorMessage } from "@/lib/api";
import { isOverdue } from "@/lib/dates";
import { STATUS_LABELS, STATUSES, type BoardTask, type Task, type TaskStatus } from "@/lib/types";
import { TaskBoard } from "./task-board";

type Props = {
  /** Undefined while the tasks are loading */
  tasks: Task[] | undefined;
  onChanged: (task: Task) => void;
};

/** The board for real tasks. A moved card stays where it was put while the server saves it. */
export function SavedBoard({ tasks, onChanged }: Props) {
  const showToast = useToast();
  const [moved, setMoved] = useState<Record<string, TaskStatus>>({});

  if (!tasks) {
    return (
      <div aria-busy="true" className="grid gap-4 md:grid-cols-3">
        {STATUSES.map((status) => (
          <Skeleton key={status} className="h-96 rounded-panel max-md:not-first:hidden" />
        ))}
      </div>
    );
  }

  async function move({ id }: BoardTask, status: TaskStatus) {
    setMoved((current) => ({ ...current, [id]: status }));
    try {
      const updated = await api<Task>(`/tasks/${id}/status`, { method: "PATCH", body: { status } });
      onChanged(updated);
      showToast("success", `Moved to ${STATUS_LABELS[status]}`);
    } catch (error) {
      showToast("error", errorMessage(error));
    }
    setMoved((current) => {
      // The card may have been moved again in the meantime; then that move is still being saved.
      if (current[id] !== status) return current;
      const rest = { ...current };
      delete rest[id];
      return rest;
    });
  }

  const shown = tasks.map((task) => {
    const status = moved[task.id] ?? task.status;
    return { ...task, status, is_overdue: isOverdue({ ...task, status }) };
  });
  return <TaskBoard tasks={shown} hrefOf={({ id }) => `/tasks/${id}`} onMove={move} />;
}
