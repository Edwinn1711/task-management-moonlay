import type { Metadata } from "next";
import { TaskList } from "@/components/tasks/task-list";

export const metadata: Metadata = { title: "All Tasks" };

export default function TasksPage() {
  return <TaskList />;
}
