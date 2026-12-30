"use client";

import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import type { Task, TaskInput } from "@/lib/types";
import { TaskForm } from "./task-form";

export function CreateTask() {
  const router = useRouter();
  const showToast = useToast();

  async function create(values: TaskInput) {
    await api<Task>("/tasks", { method: "POST", body: values });
    showToast("success", "Task created");
    router.push("/tasks");
  }

  return (
    <TaskForm
      submitLabel="Create Task"
      onSubmit={create}
      onCancel={() => router.push("/tasks")}
    />
  );
}
