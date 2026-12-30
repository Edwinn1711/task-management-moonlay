"use client";

import { ArrowLeft, CloudOff, FileQuestion, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonClass } from "@/components/ui/button";
import { Message, Skeleton } from "@/components/ui/message";
import { PageHeader } from "@/components/ui/page-header";
import { useToast } from "@/components/ui/toast";
import { api, ApiError, errorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/dates";
import { lastList } from "@/lib/last-list";
import type { Task, TaskInput } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { DeadlinePanel } from "./deadline-panel";
import { DeleteTaskDialog } from "./delete-task-dialog";
import { StatusSteps, useStatusChange } from "./status";
import { TaskForm } from "./task-form";

function TaskInformation({ task, onChanged }: { task: Task; onChanged: (task: Task) => void }) {
  const { status, pending, change } = useStatusChange({ task, onChanged });
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section className="panel min-w-0 p-5 sm:p-7">
        <h2 className="text-2xl leading-8 font-bold tracking-tight wrap-anywhere">{task.title}</h2>
        <p
          className={`mt-3 max-w-[70ch] text-base leading-7 wrap-anywhere whitespace-pre-wrap ${task.description ? "" : "text-muted"}`}
        >
          {task.description ?? "No description. Edit the task to add one."}
        </p>
        <h3 className="mt-8 mb-2 font-semibold">Status</h3>
        <StatusSteps status={status} pending={pending} onChange={change} />
      </section>
      <div className="grid gap-4 sm:max-lg:grid-cols-2">
        <DeadlinePanel task={{ ...task, status }} />
        <section aria-label="More information" className="panel p-3">
          <Link
            href={`/tasks?assignee_id=${task.assignee.id}`}
            className="flex items-center gap-3 rounded-control p-3 transition-colors hover:bg-canvas"
          >
            <Avatar name={task.assignee.name} size="md" />
            <span className="min-w-0">
              <span className="block text-[13px] text-muted">Assignee</span>
              <span className="block truncate font-semibold">{task.assignee.name}</span>
            </span>
          </Link>
          <dl className="mt-1 space-y-2 border-t border-line px-3 pt-4 pb-2 text-[13px]">
            {[
              { label: "Created", moment: task.created_at },
              { label: "Last updated", moment: task.updated_at },
            ].map(({ label, moment }) => (
              <div key={label} className="flex justify-between gap-3">
                <dt className="text-muted">{label}</dt>
                <dd className="font-medium tabular-nums">{formatDateTime(moment)}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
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
    const saved = await api<Task>(`/tasks/${id}`, { method: "PUT", body: values });
    setData(() => saved);
    showToast("success", "Changes saved");
    stopEditing();
  }

  if (error) {
    // 422 means the id in the address is not even a valid id.
    const missing = error instanceof ApiError && [404, 422].includes(error.status);
    return (
      <div className="panel">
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
        href={lastList()}
        className="mb-3 inline-flex items-center gap-1.5 self-start rounded-md font-medium text-muted transition-colors hover:text-ink"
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
        <div aria-busy="true" className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Skeleton className="h-72 rounded-panel" />
          <Skeleton className="h-72 rounded-panel max-lg:hidden" />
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
        <TaskInformation task={task} onChanged={(changed) => setData(() => changed)} />
      )}

      <DeleteTaskDialog
        task={taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onDeleted={() => router.replace(lastList())}
      />
    </>
  );
}
