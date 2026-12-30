import { dateOf, daysBetween, formatDate, formatMonthDay, todayIso } from "@/lib/dates";
import type { Task } from "@/lib/types";

function countDays(days: number): string {
  return `${days} ${days === 1 ? "day" : "days"}`;
}

/** How the deadline stands, in the colour that means the same everywhere else. */
function describe({ status, deadline }: Task, today: string) {
  const left = daysBetween(today, deadline);
  if (status === "done") return { text: "Done", color: "bg-[#cdebc6] text-done-ink" };
  if (left < 0) return { text: `${countDays(-left)} overdue`, color: "bg-danger-soft text-danger-ink" };
  if (left === 0) return { text: "Due today", color: "bg-sun text-coal" };
  return { text: `${countDays(left)} left`, color: "bg-coal text-white" };
}

/** Where today is between the day a task was created and its deadline. */
export function DeadlinePanel({ task }: { task: Task }) {
  const today = todayIso();
  const { text, color } = describe(task, today);
  const created = dateOf(task.created_at);
  // The line runs until today when the deadline has passed.
  const end = task.deadline > today ? task.deadline : today;
  const position = (date: string) =>
    Math.min(100, Math.max(0, (daysBetween(created, date) / daysBetween(created, end)) * 100));

  return (
    <section
      aria-label="Deadline"
      className={`rounded-panel p-5 shadow-panel transition-colors duration-500 sm:p-6 ${color}`}
    >
      <p className="text-3xl leading-9 font-extrabold tracking-tight">{text}</p>
      <p className="mt-1 font-medium">
        Deadline <time dateTime={task.deadline}>{formatDate(task.deadline)}</time>
      </p>
      {/* Without a day between them there is nothing to draw */}
      {task.status !== "done" && end > created && (
        <div className="mt-6" aria-hidden>
          <div className="relative h-2.5 rounded-full bg-current/20">
            <span
              className="absolute inset-y-0 left-0 min-w-2.5 origin-left rounded-full bg-current transition-transform duration-700 ease-out-quint starting:scale-x-0"
              style={{ width: `${position(today)}%` }}
            />
            {task.deadline < today && (
              <span
                className="absolute -inset-y-1 w-0.5 bg-current"
                style={{ left: `${position(task.deadline)}%` }}
              />
            )}
          </div>
          <div className="mt-2 flex justify-between text-[13px] font-medium">
            <span>Created {formatMonthDay(created)}</span>
            <span>{end === task.deadline ? `Due ${formatMonthDay(end)}` : "Today"}</span>
          </div>
        </div>
      )}
    </section>
  );
}
