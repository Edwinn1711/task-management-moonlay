import { CircleCheck, CircleDashed, LayoutList, Timer, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { DashboardSummary } from "@/lib/types";

type Card = {
  key: "total" | "todo" | "in_progress" | "done";
  label: string;
  href: string;
  icon: LucideIcon;
  className: string;
  iconClassName: string;
};

const CARDS: Card[] = [
  {
    key: "total",
    label: "Total Tasks",
    href: "/tasks",
    icon: LayoutList,
    className: "bg-white",
    iconClassName: "text-navy",
  },
  {
    key: "todo",
    label: "Todo",
    href: "/tasks?status=todo",
    icon: CircleDashed,
    className: "bg-todo-soft",
    iconClassName: "text-todo-ink",
  },
  {
    key: "in_progress",
    label: "In Progress",
    href: "/tasks?status=in_progress",
    icon: Timer,
    className: "bg-progress-soft",
    iconClassName: "text-progress-ink",
  },
  {
    key: "done",
    label: "Done",
    href: "/tasks?status=done",
    icon: CircleCheck,
    className: "bg-done-soft",
    iconClassName: "text-done-ink",
  },
];

export function percentOf(count: number, total: number): number {
  return total === 0 ? 0 : Math.round((count / total) * 100);
}

/** Each card opens the task list filtered to what it counts. */
export function StatCards({ summary }: { summary: DashboardSummary }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {CARDS.map(({ key, label, href, icon: Icon, className, iconClassName }) => (
        <li key={key}>
          <Link
            href={href}
            className={`flex items-center gap-3 rounded-panel border border-line p-4 transition-colors hover:border-muted ${className}`}
          >
            <Icon className={`size-5 shrink-0 ${iconClassName}`} strokeWidth={1.75} aria-hidden />
            <span className="font-medium">{label}</span>
            <span className="ml-auto flex items-baseline gap-2 tabular-nums">
              {key !== "total" && (
                <span className="text-[13px] text-slate-600">
                  {percentOf(summary[key], summary.total)}%
                </span>
              )}
              <span className="text-2xl leading-8 font-semibold tracking-tight">
                {summary[key]}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
