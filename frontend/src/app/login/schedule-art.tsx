const DAYS = 10;
const DAY_WIDTH = 48;
const ROW_HEIGHT = 40;

// One bar per task: [first day, length in days, color]
const BARS: [number, number, string][] = [
  [0, 3, "#dff3da"],
  [1, 4, "#3a4043"],
  [3, 3, "#ffd84d"],
  [5, 4, "#3a4043"],
  [4, 2, "#cfe3ff"],
  [7, 3, "#33393c"],
  [6, 2, "#3a4043"],
];

/** A team schedule reduced to its geometry: days across, tasks down, a line for today. */
export function ScheduleArt() {
  const width = DAYS * DAY_WIDTH;
  const height = BARS.length * ROW_HEIGHT;
  return (
    <svg viewBox={`-4 -4 ${width + 8} ${height + 8}`} className="w-full max-w-xl" aria-hidden>
      {Array.from({ length: DAYS + 1 }, (_, day) => (
        <line
          key={day}
          x1={day * DAY_WIDTH}
          x2={day * DAY_WIDTH}
          y1={0}
          y2={height}
          stroke="#33393c"
        />
      ))}
      {BARS.map(([start, days, color], row) => (
        <rect
          key={row}
          x={start * DAY_WIDTH + 3}
          y={row * ROW_HEIGHT + 11}
          width={days * DAY_WIDTH - 6}
          height={18}
          rx={9}
          fill={color}
        />
      ))}
      <line
        x1={5.5 * DAY_WIDTH}
        x2={5.5 * DAY_WIDTH}
        y1={0}
        y2={height}
        stroke="#ffffff"
        strokeWidth={1.5}
      />
      <circle cx={5.5 * DAY_WIDTH} cy={0} r={4} fill="#ffffff" />
    </svg>
  );
}
