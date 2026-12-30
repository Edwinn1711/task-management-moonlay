import { LayoutDashboard, ListTodo, MessagesSquare, SquarePlus } from "lucide-react";

export const DASHBOARD = { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard };
export const TASKS = { href: "/tasks", label: "Tasks", icon: ListTodo };
export const ADD_TASK = { href: "/tasks/new", label: "Add Task", icon: SquarePlus };
export const ASSISTANT = { href: "/assistant", label: "AI Assistant", icon: MessagesSquare };

const HREFS = [DASHBOARD, TASKS, ADD_TASK, ASSISTANT].map((link) => link.href);

/** The most specific link that contains the page: /tasks/new is not also "Tasks". */
export function activeHref(pathname: string): string | undefined {
  return HREFS.filter((href) => pathname === href || pathname.startsWith(`${href}/`)).sort(
    (a, b) => b.length - a.length,
  )[0];
}
