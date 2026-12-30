import type { Metadata } from "next";
import { CreateTask } from "@/components/tasks/create-task";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Create New Task" };

export default function NewTaskPage() {
  return (
    <>
      <PageHeader
        title="Create New Task"
        description="Create and assign a new task to your team."
      />
      <CreateTask />
    </>
  );
}
