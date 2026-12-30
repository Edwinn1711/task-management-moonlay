import {
  ArrowUpRight,
  BellRing,
  CircleCheck,
  CircleDashed,
  LayoutList,
  Timer,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { CountUp } from "@/components/ui/count-up";
import { ProgressRing } from "@/components/ui/progress-ring";
import type { DashboardSummary, TaskStatus } from "@/lib/types";

const RING = 148;

function percentOf(count: number, total: number): number {
  return total === 0 ? 0 : Math.round((count / total) * 100);
}

function TotalCard({ summary }: { summary: DashboardSummary }) {
  const { total, done, attention_total: attention } = summary;
  return (
    <div className="relative flex h-full flex-col justify-between gap-6 rounded-panel bg-coal p-6 text-white shadow-panel transition duration-300 ease-out-quint hover:-translate-y-1">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/tasks"
            // The link covers the whole card, except the button below
            className="flex items-center gap-2.5 font-semibold after:absolute after:inset-0 after:rounded-panel"
          >
            <LayoutList className="size-5 text-sun" aria-hidden />
            Total Tasks
          </Link>
          <p className="mt-3 text-7xl leading-none font-extrabold tracking-tight tabular-nums max-sm:text-6xl">
            <CountUp value={total} />
          </p>
        </div>
        <div className="relative flex items-center justify-center">
          <ProgressRing done={done} total={total} size={RING} strokeWidth={16} />
          <p className="absolute text-center">
            <span className="block text-3xl leading-8 font-bold tabular-nums">
              {percentOf(done, total)}%
            </span>
            <span className="text-[13px] text-mist">completed</span>
          </p>
        </div>
      </div>
      {attention > 0 ? (
        <button
          type="button"
          popoverTarget="notifications"
          className="relative flex min-h-11 w-fit items-center gap-2.5 rounded-control bg-white/10 px-4 py-2 text-left font-semibold transition hover:bg-white/18 active:scale-[0.97]"
        >
          <BellRing className="size-4.5 text-sun" aria-hidden />
          {attention} overdue or due today
        </button>
      ) : (
        <p className="flex min-h-11 items-center text-mist">Nothing is overdue or due today.</p>
      )}
    </div>
  );
}

type CardProps = {
  status: TaskStatus;
  label: string;
  icon: LucideIcon;
  className: string;
  summary: DashboardSummary;
  children?: ReactNode;
};

function StatusCard({ status, label, icon: Icon, className, summary, children }: CardProps) {
  return (
    <Link
      href={`/tasks?status=${status}`}
      className={`group flex h-full flex-col justify-between gap-5 rounded-panel p-5 shadow-panel transition duration-300 ease-out-quint hover:-translate-y-1 ${className}`}
    >
      <span className="flex items-center gap-2 font-semibold">
        <Icon className="size-5 shrink-0" aria-hidden />
        {label}
        <ArrowUpRight
          className="ml-auto size-5 shrink-0 opacity-50 transition duration-300 ease-out-quint group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
          aria-hidden
        />
      </span>
      <span className="flex items-end justify-between gap-3">
        <span className="flex items-baseline gap-2 tabular-nums">
          <span className="text-5xl leading-none font-extrabold tracking-tight">
            <CountUp value={summary[status]} />
          </span>
          <span className="font-medium">{percentOf(summary[status], summary.total)}%</span>
        </span>
        {children}
      </span>
    </Link>
  );
}

/** Each card opens the task list filtered to what it counts. */
export function StatCards({ summary }: { summary: DashboardSummary }) {
  const working = summary.team.filter((member) => member.in_progress > 0);
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <li className="col-span-2 row-span-2">
        <TotalCard summary={summary} />
      </li>
      <li className="col-span-2">
        <StatusCard
          status="in_progress"
          label="In Progress"
          icon={Timer}
          className="bg-sun text-coal"
          summary={summary}
        >
          <span className="flex -space-x-1" title={working.map(({ user }) => user.name).join(", ")}>
            {working.slice(0, 4).map(({ user }) => (
              <span key={user.id} className="rounded-full ring-3 ring-sun">
                <Avatar name={user.name} size="md" />
              </span>
            ))}
          </span>
        </StatusCard>
      </li>
      <li>
        <StatusCard
          status="todo"
          label="Todo"
          icon={CircleDashed}
          className="bg-[#cfe3ff] text-todo-ink"
          summary={summary}
        />
      </li>
      <li>
        <StatusCard
          status="done"
          label="Done"
          icon={CircleCheck}
          className="bg-[#cdebc6] text-done-ink"
          summary={summary}
        />
      </li>
    </ul>
  );
}
