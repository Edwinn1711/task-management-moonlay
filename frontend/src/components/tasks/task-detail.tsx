"use client";

import { ArrowLeft, CloudOff, FileQuestion, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonClass } from "@/components/ui/button";
import { Message, Skeleton } from "@/components/ui/message";
import { PageHeader } from "@/components/ui/page-header";
import { useToast } from "@/components/ui/toast";
import { api, ApiError, errorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/dates";
import type { Task, TaskInput } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { Deadline } from "./deadline";
import { DeleteTaskDialog } from "./delete-task-dialog";
import { StatusSelect } from "./status";
import { TaskForm } from "./task-form";

function Property({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-7 items-center gap-3">
      <dt className="w-24 shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

function TaskInformation({ task, onChanged }: { task: Task; onChanged: (task: Task) => void }) {
  return (
    <div className="grid rounded-panel border border-line bg-white lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section className="p-5 sm:p-6">
        <h2 className="text-lg leading-7 font-semibold break-words">{task.title}</h2>
        <p
          className={`mt-3 max-w-[70ch] leading-6 break-words whitespace-pre-wrap ${task.description ? "" : "text-muted"}`}
        >
          {task.description ?? "No description. Edit the task to add one."}
        </p>
      </section>
      <dl className="space-y-3 border-t border-line p-5 sm:p-6 lg:border-t-0 lg:border-l">
        <Property label="Status">
          <StatusSelect task={task} onChanged={onChanged} />
        </Property>
        <Property label="Deadline">
          <Deadline task={task} />
        </Property>
        <Property label="Assignee">
          <span className="flex items-center gap-2">
            <Avatar name={task.assignee.name} />
            <span className="truncate">{task.assignee.name}</span>
          </span>
        </Property>
        <Property label="Created">{formatDateTime(task.created_at)}</Property>
        <Property label="Last updated">{formatDateTime(task.updated_at)}</Property>
      </dl>
    </div>
  );
}

export function TaskDetail({ id }: { id: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const editing = useSearchParams().has("edit");
  const showToast = useToast();
  const { data: task, error, reload, setData } = useApi<Task>(
    `/tasks/${encodeURIComponent(id)}`,
  );
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  const stopEditing = () => router.replace(pathname);

  async function save(values: TaskInput) {
    setData(await api<Task>(`/tasks/${id}`, { method: "PUT", body: values }));
    showToast("success", "Changes saved");
    stopEditing();
  }

  if (error) {
    // 422 means the id in the address is not even a valid id.
    const missing = error instanceof ApiError && [404, 422].includes(error.status);
    return (
      <div className="rounded-panel border border-line bg-white">
        <Message
          icon={missing ? FileQuestion : CloudOff}
          title={missing ? "Task not found" : "Task didn't load"}
          description={
            missing ? "It may have been deleted, or the link is wrong." : errorMessage(error)
          }
        >
          {!missing && <Button onClick={reload}>Try again</Button>}
          <Link href="/tasks" className={buttonClass(missing ? "primary" : "secondary")}>
            Back to Tasks
          </Link>
        </Message>
      </div>
    );
  }

  return (
    <>
      <Link
        href="/tasks"
        className="mb-3 inline-flex items-center gap-1.5 text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to Tasks
      </Link>
      <PageHeader title={editing ? "Edit Task" : "Task Details"}>
        {task && !editing && (
          <div className="flex gap-2">
            <Button variant="danger-outline" onClick={() => setTaskToDelete(task)}>
              <Trash2 className="size-4" aria-hidden />
              Delete Task
            </Button>
            <Button onClick={() => router.replace(`${pathname}?edit=1`)}>
              <Pencil className="size-4" aria-hidden />
              Edit Task
            </Button>
          </div>
        )}
      </PageHeader>

      {!task ? (
        <div
          aria-busy="true"
          className="space-y-3 rounded-panel border border-line bg-white p-5 sm:p-6"
        >
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ) : editing ? (
        <TaskForm
          initialValues={{
            title: task.title,
            description: task.description ?? "",
            status: task.status,
            deadline: task.deadline,
            assignee_id: task.assignee.id,
          }}
          submitLabel="Save Changes"
          onSubmit={save}
          onCancel={stopEditing}
        />
      ) : (
        <TaskInformation task={task} onChanged={setData} />
      )}

      <DeleteTaskDialog
        task={taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onDeleted={() => router.replace("/tasks")}
      />
    </>
  );
}
