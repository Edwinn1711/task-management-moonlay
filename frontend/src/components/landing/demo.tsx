"use client";

import { RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Deadline } from "@/components/tasks/deadline";
import { StatusBadge } from "@/components/tasks/status";
import { TaskBoard } from "@/components/tasks/task-board";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DayStrip } from "@/components/ui/day-strip";
import { ProgressRing } from "@/components/ui/progress-ring";
import { addDays, formatDeadline, isOverdue } from "@/lib/dates";
import type { BoardTask, TaskStatus } from "@/lib/types";

type Row = { title: string; name: string; status: TaskStatus; day: number };

// Deadlines count from today, so the example never gets old.
const EXAMPLES: Row[] = [
  { title: "Review login flow", name: "Ani Wijaya", status: "in_progress", day: -1 },
  { title: "Update API endpoint", name: "Budi Santoso", status: "in_progress", day: 0 },
  { title: "Write API documentation", name: "Siti Rahma", status: "todo", day: 0 },
  { title: "Fix notification bug", name: "Ani Wijaya", status: "todo", day: 1 },
  { title: "Design the dashboard", name: "Devin Siahaan", status: "done", day: 2 },
  { title: "Connect the payment page", name: "Rizky Pratama", status: "todo", day: 4 },
];

function exampleTasks(today: string): BoardTask[] {
  return EXAMPLES.map(({ title, name, status, day }) => ({
    id: title,
    title,
    status,
    deadline: addDays(today, day),
    is_overdue: day < 0 && status !== "done",
    assignee: { name },
  }));
}

function Calendar({ tasks, today }: { tasks: BoardTask[]; today: string }) {
  const [selected, setSelected] = useState(today);
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index - 1));
  const counts: Record<string, number> = {};
  for (const task of tasks) counts[task.deadline] = (counts[task.deadline] ?? 0) + 1;
  const due = tasks.filter((task) => task.deadline === selected);

  return (
    <section className="panel p-5 sm:p-7">
      <h2 className="text-xl font-bold tracking-tight">See the week at a glance</h2>
      <p className="mt-1 text-muted">Pick a day to see what is due.</p>
      <div className="mt-5">
        <DayStrip
          days={days}
          today={today}
          selected={selected}
          counts={counts}
          onSelect={setSelected}
        />
      </div>
      <div className="mt-4 min-h-37 border-t border-line pt-2" aria-live="polite">
        {due.length === 0 ? (
          <p className="py-4 text-muted">Nothing due on {formatDeadline(selected)}.</p>
        ) : (
          <ul className="divide-y divide-line">
            {due.map((task) => (
              <li key={task.id} className="flex items-center gap-3 py-3">
                <Avatar name={task.assignee.name} size="md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{task.title}</span>
                  <span className="block truncate text-[13px] text-muted">
                    {task.assignee.name}
                  </span>
                </span>
                <span className="flex flex-col items-end gap-1 text-[13px]">
                  <StatusBadge status={task.status} />
                  <Deadline task={task} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

const QUESTIONS: { question: string; answer: (tasks: BoardTask[], today: string) => string }[] = [
  {
    question: "How many tasks are done?",
    answer: (tasks) =>
      `${tasks.filter((task) => task.status === "done").length} of ${tasks.length} tasks are done.`,
  },
  {
    question: "What is still due today?",
    answer: (tasks, today) => {
      const due = tasks.filter((task) => task.deadline === today && task.status !== "done");
      if (due.length === 0) return "Nothing. Everything due today is done.";
      return due.map((task) => `${task.title} (${task.assignee.name})`).join(" and ") + ".";
    },
  },
  {
    question: "What does Ani still have to do?",
    answer: (tasks) => {
      const open = tasks.filter(
        (task) => task.assignee.name === "Ani Wijaya" && task.status !== "done",
      );
      if (open.length === 0) return "Nothing. Ani has finished every task.";
      return open.map((task) => task.title).join(" and ") + ".";
    },
  },
];

function Ask({ tasks, today }: { tasks: BoardTask[]; today: string }) {
  const [index, setIndex] = useState(0);
  const { question, answer } = QUESTIONS[index];

  return (
    <section className="flex flex-col rounded-panel bg-coal p-5 text-white sm:p-7">
      <h2 className="text-xl font-bold tracking-tight">Ask instead of searching</h2>
      <p className="mt-1 text-mist">
        In the app, the AI Assistant answers from your team&apos;s tasks.
      </p>
      <div className="mt-5 flex flex-1 flex-col justify-end gap-3" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={question}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.15 }}
            className="space-y-3"
          >
            <p className="ml-auto w-fit max-w-[85%] rounded-panel rounded-tr-md bg-sun px-4 py-2.5 font-medium text-coal">
              {question}
            </p>
            <p className="w-fit max-w-[90%] rounded-panel rounded-tl-md bg-white px-4 py-2.5 text-ink">
              {answer(tasks, today)}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {QUESTIONS.map((item, position) => (
          <button
            key={item.question}
            type="button"
            aria-pressed={position === index}
            onClick={() => setIndex(position)}
            className="min-h-10 rounded-full px-4 py-2 text-left text-[13px] font-semibold ring-1 ring-white/25 transition ring-inset hover:bg-white/10 active:scale-95 aria-pressed:bg-white/15 aria-pressed:ring-white"
          >
            {item.question}
          </button>
        ))}
      </div>
    </section>
  );
}

/** A working copy of the app's ideas. Board, week and answers all read the same example tasks. */
export function Demo({ today }: { today: string }) {
  const [tasks, setTasks] = useState(() => exampleTasks(today));
  const [changed, setChanged] = useState(false);
  const done = tasks.filter((task) => task.status === "done").length;

  function move({ id }: BoardTask, status: TaskStatus) {
    setChanged(true);
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? { ...task, status, is_overdue: isOverdue({ ...task, status }) }
          : task,
      ),
    );
  }

  function reset() {
    setChanged(false);
    setTasks(exampleTasks(today));
  }

  return (
    <>
      <section id="try" className="scroll-mt-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <h2 className="text-[28px] leading-9 font-bold tracking-tight sm:text-4xl sm:leading-11">
              Try it before you sign up
            </h2>
            <p className="mt-2 max-w-xl text-base text-muted">
              Drag a task to another column, or press the button on its card. The week and the
              answers below follow along.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2.5 font-semibold tabular-nums">
              <ProgressRing done={done} total={tasks.length} size={40} strokeWidth={6} />
              {done} of {tasks.length} done
            </span>
            <Button variant="secondary" onClick={reset} disabled={!changed}>
              <RotateCcw className="size-4" aria-hidden />
              Reset
            </Button>
          </div>
        </div>
        <TaskBoard tasks={tasks} onMove={move} />
      </section>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Calendar tasks={tasks} today={today} />
        <Ask tasks={tasks} today={today} />
      </div>
    </>
  );
}
