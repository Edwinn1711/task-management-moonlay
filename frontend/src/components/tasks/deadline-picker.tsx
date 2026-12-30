import { DayStrip } from "@/components/ui/day-strip";
import { Input } from "@/components/ui/field";
import { addDays, mondayOf, todayIso } from "@/lib/dates";

const MIN_DATE = "2000-01-01";
const MAX_DATE = "9999-12-31";

type Props = { id: string; value: string; error?: string; onChange: (date: string) => void };

/** One press for the usual dates, a week to pick from, and a date field for any other day. */
export function DeadlinePicker({ id, value, error, onChange }: Props) {
  const today = todayIso();
  const shortcuts = [
    { label: "Today", date: today },
    { label: "Tomorrow", date: addDays(today, 1) },
    { label: "Next week", date: addDays(mondayOf(today), 7) },
  ];
  // While someone types a year, the field passes through dates like 0002-01-05.
  const usable = value >= MIN_DATE && value < "9999-12-01";
  const monday = mondayOf(usable ? value : today);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-2">
        <Input
          id={id}
          type="date"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          min={MIN_DATE}
          max={MAX_DATE}
          required
          error={error}
          className="sm:w-44!"
        />
        {shortcuts.map(({ label, date }) => (
          <button
            key={label}
            type="button"
            aria-pressed={date === value}
            onClick={() => onChange(date)}
            className="h-11 rounded-control bg-canvas px-3.5 font-semibold whitespace-nowrap transition hover:bg-line active:scale-[0.97] aria-pressed:bg-sun max-sm:flex-auto max-sm:px-2"
          >
            {label}
          </button>
        ))}
      </div>
      <div className="rounded-control border border-line p-1.5">
        <DayStrip
          days={Array.from({ length: 7 }, (_, index) => addDays(monday, index))}
          today={today}
          selected={value}
          onSelect={onChange}
        />
      </div>
    </div>
  );
}
