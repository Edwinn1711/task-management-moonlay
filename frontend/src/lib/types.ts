export type TaskStatus = "todo" | "in_progress" | "done";

export type User = {
  id: string;
  name: string;
  email: string;
};

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  /** Calendar date, YYYY-MM-DD */
  deadline: string;
  assignee: User;
  created_at: string;
  updated_at: string;
  is_overdue: boolean;
};

/** What a task card on the board shows */
export type BoardTask = Pick<Task, "id" | "title" | "status" | "deadline" | "is_overdue"> & {
  assignee: { name: string };
};

export type TaskInput = {
  title: string;
  description: string;
  status: TaskStatus;
  deadline: string;
  assignee_id: string;
};

export type TaskPage = {
  items: Task[];
  total: number;
  page: number;
  page_size: number;
};

export type TeamMember = { user: User; todo: number; in_progress: number; done: number };

export type DashboardSummary = {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
  recent_tasks: Task[];
  upcoming_tasks: Task[];
  /** Unfinished tasks that are overdue or due today */
  attention_tasks: Task[];
  attention_total: number;
  /** Everyone, most unfinished tasks first */
  team: TeamMember[];
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  /** The tasks that an answer names */
  tasks?: Task[];
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "Todo",
  in_progress: "In Progress",
  done: "Done",
};

export const STATUSES = Object.keys(STATUS_LABELS) as TaskStatus[];
