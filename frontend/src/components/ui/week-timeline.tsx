"use client";

import { CircleCheck, CircleDashed, Timer } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import type { TaskStatus } from "@/lib/types";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_MS = 1700;

// One row per task: first and last day, counted from Monday
const TASKS: { title: string; from: number; to: number }[] = [
  { title: "Setup", from: 0, to: 1 },
  { title: "Login page", from: 1, to: 3 },
  { title: "Dashboard", from: 2, to: 5 },
  { title: "API", from: 3, to: 4 },
  { title: "Testing", from: 4, to: 6 },
];

const LOOK: Record<TaskStatus, { icon: typeof Timer; className: string }> = {
  todo: { icon: CircleDashed, className: "bg-todo-soft text-todo-ink" },
  in_progress: { icon: Timer, className: "bg-sun text-coal" },
  done: { icon: CircleCheck, className: "bg-done-soft text-done-ink" },
};

/** An example week that plays by itself: tasks change status as the days pass. For coal surfaces. */
export function WeekTimeline() {
  const [day, setDay] = useState(2);
  const [playing, setPlaying] = useState(true);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!playing || reducedMotion) return;
    const timer = setInterval(() => setDay((current) => (current + 1) % DAYS.length), DAY_MS);
    return () => clearInterval(timer);
  }, [playing, reducedMotion]);

  function show(next: number) {
    setPlaying(false);
    setDay(next);
  }

  return (
    <div role="group" aria-label="Example week">
      <div className="grid grid-cols-7">
        {DAYS.map((label, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={index === day}
            onClick={() => show(index)}
            className="mx-auto h-9 w-full max-w-16 rounded-full text-[13px] font-semibold text-mist transition-colors duration-300 hover:text-white aria-pressed:bg-white aria-pressed:text-coal"
          >
            {label}
          </button>
        ))}
      </div>
      <div className="relative mt-3">
        <div className="absolute inset-0 grid grid-cols-7" aria-hidden>
          {DAYS.map((label) => (
            <span key={label} className="mx-auto w-px bg-white/10" />
          ))}
        </div>
        <motion.span
          aria-hidden
          initial={false}
          animate={{ left: `${((day + 0.5) / DAYS.length) * 100}%` }}
          transition={{ type: "spring", duration: 0.8, bounce: 0.15 }}
          className="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-white"
        />
        <ul className="relative space-y-2 py-2">
          {TASKS.map(({ title, from, to }) => {
            const status = day < from ? "todo" : day > to ? "done" : "in_progress";
            const { icon: Icon, className } = LOOK[status];
            return (
              <li key={title} className="grid grid-cols-7">
                <span
                  style={{ gridColumn: `${from + 1} / ${to + 2}` }}
                  className={`mx-1 flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors duration-500 max-sm:px-2 max-sm:text-xs ${className}`}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span className="truncate">{title}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
