type Props = { done: number; total: number; size: number; strokeWidth: number };

/** Share of finished tasks. The arc moves when a task is finished; the text next to it says the same. */
export function ProgressRing({ done, total, size, strokeWidth }: Props) {
  const radius = (size - strokeWidth) / 2;
  const length = 2 * Math.PI * radius;
  const share = total === 0 ? 0 : done / total;
  const circle = { cx: size / 2, cy: size / 2, r: radius, strokeWidth, fill: "none" };
  return (
    <svg width={size} height={size} className="shrink-0 -rotate-90" aria-hidden>
      <circle {...circle} className="stroke-current opacity-15" />
      <circle
        {...circle}
        strokeLinecap="round"
        strokeDasharray={length}
        strokeDashoffset={length * (1 - share)}
        className={`stroke-sun transition-[stroke-dashoffset] duration-700 ease-out-quint ${share === 0 ? "opacity-0" : ""}`}
      />
    </svg>
  );
}
