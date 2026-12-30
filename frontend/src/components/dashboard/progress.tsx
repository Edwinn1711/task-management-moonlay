import type { DashboardSummary } from "@/lib/types";
import { percentOf } from "./stat-cards";

/** Share of finished work; the bar uses the status colors of the cards above it. */
export function Progress({ summary }: { summary: DashboardSummary }) {
  const { total, done, in_progress, todo } = summary;
  const segments = [
    { name: "Done", count: done, color: "bg-done" },
    { name: "In Progress", count: in_progress, color: "bg-progress" },
    { name: "Todo", count: todo, color: "bg-todo" },
  ].filter((segment) => segment.count > 0);

  return (
    <section
      aria-labelledby="progress-title"
      className="rounded-panel border border-line bg-white p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="progress-title" className="font-semibold">
          Task completion
        </h2>
        <p className="text-muted tabular-nums">
          {done} of {total} done, {percentOf(done, total)}%
        </p>
      </div>
      <div className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
        {segments.map(({ name, count, color }) => (
          <span
            key={name}
            title={`${name}: ${count}`}
            className={color}
            style={{ flexGrow: count }}
          />
        ))}
      </div>
    </section>
  );
}
