"use client";

import { motion } from "motion/react";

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
      <motion.circle
        {...circle}
        strokeLinecap="round"
        strokeDasharray={length}
        initial={{ strokeDashoffset: length }}
        animate={{ strokeDashoffset: length * (1 - share) }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className={`stroke-sun ${share === 0 ? "opacity-0" : ""}`}
      />
    </svg>
  );
}
