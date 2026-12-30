"use client";

import Link from "next/link";
import { useState } from "react";
import { StatusDot } from "@/components/tasks/status";
import { Avatar } from "@/components/ui/avatar";
import { STATUS_LABELS, type TaskStatus, type TeamMember } from "@/lib/types";

const SHOWN = 6;

// Unfinished work first: that is what makes someone busy.
const SEGMENTS: { status: TaskStatus; color: string }[] = [
  { status: "in_progress", color: "bg-progress" },
  { status: "todo", color: "bg-todo" },
  { status: "done", color: "bg-done" },
];

const totalOf = ({ todo, in_progress, done }: TeamMember) => todo + in_progress + done;

/** How the work is divided. Each person opens their own tasks. */
export function TeamWorkload({ team }: { team: TeamMember[] }) {
  const [expanded, setExpanded] = useState(false);
  const most = Math.max(1, ...team.map(totalOf));
  const members = expanded ? team : team.slice(0, SHOWN);

  return (
    <section aria-labelledby="team-title" className="panel min-w-0 overflow-hidden pb-2">
      <div className="px-5 pt-5 pb-2 sm:px-6">
        <h2 id="team-title" className="text-lg font-bold tracking-tight">
          Team workload
        </h2>
        <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
          {SEGMENTS.map(({ status }) => (
            <span key={status} className="flex items-center gap-1.5">
              <StatusDot status={status} />
              {STATUS_LABELS[status]}
            </span>
          ))}
        </p>
      </div>
      <ul>
        {members.map((member) => {
          const open = member.todo + member.in_progress;
          return (
            <li key={member.user.id}>
              <Link
                href={`/tasks?assignee_id=${member.user.id}`}
                className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-canvas sm:px-6"
              >
                <Avatar name={member.user.name} size="md" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="truncate font-semibold">{member.user.name}</span>
                    <span className="shrink-0 text-[13px] text-muted tabular-nums">
                      {open} open
                    </span>
                  </span>
                  <span
                    className="mt-2 flex h-2.5 origin-left gap-0.5 overflow-hidden rounded-full bg-canvas transition-transform duration-700 ease-out-quint starting:scale-x-0"
                    title={SEGMENTS.map(({ status }) => `${STATUS_LABELS[status]}: ${member[status]}`).join(", ")}
                  >
                    {SEGMENTS.map(({ status, color }) => (
                      <span
                        key={status}
                        className={`transition-[width] duration-700 ease-out-quint ${color}`}
                        style={{ width: `${(member[status] / most) * 100}%` }}
                      />
                    ))}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {team.length > SHOWN && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="mx-3 mt-1 h-10 rounded-control px-3 font-semibold transition-colors hover:bg-canvas"
        >
          {expanded ? "Show fewer people" : `Show all ${team.length} people`}
        </button>
      )}
    </section>
  );
}
