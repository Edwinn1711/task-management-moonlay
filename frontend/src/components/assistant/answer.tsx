import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { StatusDot } from "@/components/tasks/status";
import { COLUMN_COLOR } from "@/components/tasks/task-card";
import type { Task } from "@/lib/types";

/** A piece of a line; with a task when the piece is its title. */
type Part = { text: string; task?: Task };
type Block = { list: boolean; lines: Part[][] };

const BULLET = /^\s*[-*•]\s+/;

function splitAtTitles(line: string, tasks: Task[], used: Set<string>): Part[] {
  // Two tasks can share a title. The answer names them in the order of the list.
  const candidates = [
    ...tasks.filter((task) => !used.has(task.id)),
    ...tasks.filter((task) => used.has(task.id)),
  ];
  const lower = line.toLowerCase();
  const parts: Part[] = [];
  let end = 0;
  while (end < line.length) {
    // The first title from here, and the longest when several start at the same place
    let next: { start: number; task: Task } | undefined;
    for (const task of candidates) {
      const start = lower.indexOf(task.title.toLowerCase(), end);
      if (start < 0) continue;
      const better =
        !next ||
        start < next.start ||
        (start === next.start && task.title.length > next.task.title.length);
      if (better) next = { start, task };
    }
    if (!next) break;
    const { start, task } = next;
    if (start > end) parts.push({ text: line.slice(end, start) });
    end = start + task.title.length;
    parts.push({ text: line.slice(start, end), task });
    used.add(task.id);
  }
  if (end < line.length) parts.push({ text: line.slice(end) });
  return parts;
}

/** Answers are plain text in which lines starting with "- " form a list. */
function parse(text: string, tasks: Task[]): Block[] {
  const used = new Set<string>();
  const blocks: Block[] = [];
  for (const line of text.split("\n").filter((line) => line.trim())) {
    const list = BULLET.test(line);
    const parts = splitAtTitles(line.replace(BULLET, ""), tasks, used);
    const last = blocks.at(-1);
    if (last?.list === list) last.lines.push(parts);
    else blocks.push({ list, lines: [parts] });
  }
  return blocks;
}

function Line({ parts }: { parts: Part[] }) {
  return parts.map(({ text, task }, index) =>
    task ? (
      <Link
        key={index}
        href={`/tasks/${task.id}`}
        className="font-semibold underline decoration-sun-dark decoration-2 underline-offset-4 hover:decoration-coal"
      >
        {text}
      </Link>
    ) : (
      <span key={index}>{text}</span>
    ),
  );
}

function ListItem({ parts }: { parts: Part[] }) {
  const tasks = parts.flatMap(({ task }) => task ?? []);
  if (tasks.length !== 1) {
    return (
      <li className="ml-4.5 list-disc marker:text-muted">
        <Line parts={parts} />
      </li>
    );
  }
  const [task] = tasks;
  return (
    <li>
      <Link
        href={`/tasks/${task.id}`}
        className={`group flex items-center gap-3 rounded-control px-3.5 py-2.5 transition active:scale-[0.99] ${COLUMN_COLOR[task.status]}`}
      >
        <StatusDot status={task.status} />
        <span className="min-w-0 flex-1">
          {parts.map(({ text, task }, index) => (
            <span key={index} className={task && "font-semibold"}>
              {text}
            </span>
          ))}
        </span>
        <ChevronRight
          className="size-4.5 shrink-0 opacity-50 transition group-hover:translate-x-0.5 group-hover:opacity-100"
          aria-hidden
        />
      </Link>
    </li>
  );
}

/** An answer in which every task it names leads to its details. */
export function Answer({ text, tasks }: { text: string; tasks: Task[] }) {
  return (
    <div className="space-y-2.5">
      {parse(text, tasks).map(({ list, lines }, index) =>
        list ? (
          <ul key={index} className="space-y-1.5">
            {lines.map((parts, item) => (
              <ListItem key={item} parts={parts} />
            ))}
          </ul>
        ) : (
          lines.map((parts, item) => (
            <p key={`${index}-${item}`}>
              <Line parts={parts} />
            </p>
          ))
        ),
      )}
    </div>
  );
}
