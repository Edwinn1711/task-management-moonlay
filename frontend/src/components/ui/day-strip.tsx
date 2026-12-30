import { formatDate, formatWeekday } from "@/lib/dates";

type Props = {
  days: string[];
  today: string;
  selected: string;
  /** Number of tasks per day, shown as dots */
  counts?: Record<string, number>;
  onSelect: (day: string) => void;
};

/** A row of dates to pick from. The selected one is yellow, today is underlined. */
export function DayStrip({ days, today, selected, counts, onSelect }: Props) {
  return (
    <div className="grid auto-cols-fr grid-flow-col gap-1 sm:gap-2">
      {days.map((day) => {
        const count = counts?.[day] ?? 0;
        const label = `${formatWeekday(day)}, ${formatDate(day)}`;
        return (
          <button
            key={day}
            type="button"
            aria-pressed={day === selected}
            aria-label={counts ? `${label}, ${count} ${count === 1 ? "task" : "tasks"}` : label}
            onClick={() => onSelect(day)}
            className="flex flex-col items-center rounded-control py-2.5 transition duration-200 hover:bg-canvas active:scale-95 aria-pressed:bg-sun"
          >
            <span className="text-xs font-medium text-muted in-aria-pressed:text-coal">
              {formatWeekday(day)}
            </span>
            <span
              className={`mt-0.5 text-lg leading-7 font-bold tabular-nums ${day === today ? "underline decoration-2 underline-offset-4" : ""}`}
            >
              {Number(day.slice(8))}
            </span>
            {counts && (
              <span className="mt-1.5 flex h-1.5 gap-0.5">
                {Array.from({ length: Math.min(count, 3) }, (_, dot) => (
                  <span key={dot} className="size-1.5 rounded-full bg-coal" />
                ))}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
