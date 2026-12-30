"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { api, ApiError, errorMessage } from "@/lib/api";
import type { Task } from "@/lib/types";

type Props = {
  /** The task to delete; the dialog is open while this is set. */
  task: Task | null;
  onClose: () => void;
  onDeleted: () => void;
};

export function DeleteTaskDialog({ task, onClose, onDeleted }: Props) {
  const showToast = useToast();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!task) return;
    setDeleting(true);
    try {
      await api(`/tasks/${task.id}`, { method: "DELETE" }).catch((error) => {
        // Someone else already deleted it, which is the result the user wanted.
        if (!(error instanceof ApiError && error.status === 404)) throw error;
      });
      showToast("success", "Task deleted");
      onClose();
      onDeleted();
    } catch (error) {
      showToast("error", errorMessage(error));
    }
    setDeleting(false);
  }

  return (
    <ConfirmDialog
      open={task !== null}
      title="Delete task"
      description={
        <>
          <p>Are you sure you want to delete this task? This can&apos;t be undone.</p>
          {task && <p className="mt-2 font-medium text-ink">{task.title}</p>}
        </>
      }
      confirmLabel="Delete Task"
      loading={deleting}
      onConfirm={handleDelete}
      onClose={onClose}
    />
  );
}
