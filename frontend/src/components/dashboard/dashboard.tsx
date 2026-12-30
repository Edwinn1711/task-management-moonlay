"use client";

import { CloudOff, ListTodo, Plus } from "lucide-react";
import Link from "next/link";
import { useSummary } from "@/components/layout/summary-provider";
import { Button, buttonClass } from "@/components/ui/button";
import { Message, Skeleton } from "@/components/ui/message";
import { PageHeader } from "@/components/ui/page-header";
import { errorMessage } from "@/lib/api";
import { greeting } from "@/lib/dates";
import type { DashboardSummary } from "@/lib/types";
import { StatCards } from "./stat-cards";
import { TaskSection } from "./task-section";
import { TeamWorkload } from "./team-workload";
import { WeekCalendar } from "./week-calendar";

function LoadingDashboard() {
  return (
    <div aria-busy="true" className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Skeleton className="col-span-2 row-span-2 h-72 rounded-panel" />
        <Skeleton className="col-span-2 h-34 rounded-panel" />
        <Skeleton className="h-34 rounded-panel" />
        <Skeleton className="h-34 rounded-panel" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Skeleton className="h-96 rounded-panel" />
        <Skeleton className="h-96 rounded-panel" />
      </div>
    </div>
  );
}

function Overview({ summary }: { summary: DashboardSummary }) {
  return (
    <div className="space-y-4">
      <StatCards summary={summary} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <WeekCalendar />
        <TeamWorkload team={summary.team} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <TaskSection
          title="Recent Tasks"
          tasks={summary.recent_tasks}
          emptyText="No tasks yet."
          viewAllHref="/tasks?sort=newest"
        />
        <TaskSection
          title="Upcoming Deadlines"
          tasks={summary.upcoming_tasks}
          emptyText="No unfinished tasks are due today or later."
          viewAllHref="/tasks"
        />
      </div>
    </div>
  );
}

export function Dashboard({ userName }: { userName: string }) {
  const { data, error, reload } = useSummary();

  function renderContent() {
    if (error) {
      return (
        <div className="panel">
          <Message
            icon={CloudOff}
            title="The dashboard didn't load"
            description={errorMessage(error)}
          >
            <Button onClick={reload}>Try again</Button>
          </Message>
        </div>
      );
    }
    if (!data) return <LoadingDashboard />;
    if (data.total === 0) {
      return (
        <div className="panel">
          <Message
            icon={ListTodo}
            title="No tasks yet"
            description="Create the first task to see your team's progress here."
          />
        </div>
      );
    }
    return <Overview summary={data} />;
  }

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${userName.split(" ")[0]}`}
        description="Here's your task overview today."
      >
        <Link href="/tasks/new" className={buttonClass("primary", "max-md:hidden")}>
          <Plus className="size-4" aria-hidden />
          New Task
        </Link>
      </PageHeader>
      {renderContent()}
    </>
  );
}
