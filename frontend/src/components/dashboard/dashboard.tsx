"use client";

import { CloudOff, ListTodo, Plus } from "lucide-react";
import Link from "next/link";
import { Button, buttonClass } from "@/components/ui/button";
import { Message, Skeleton } from "@/components/ui/message";
import { PageHeader } from "@/components/ui/page-header";
import { errorMessage } from "@/lib/api";
import type { DashboardSummary } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { Progress } from "./progress";
import { StatCards } from "./stat-cards";
import { TaskSection } from "./task-section";

function LoadingDashboard() {
  return (
    <div aria-busy="true" className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, card) => (
          <Skeleton key={card} className="h-16.5" />
        ))}
      </div>
      <Skeleton className="h-18" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    </div>
  );
}

function Overview({ summary }: { summary: DashboardSummary }) {
  return (
    <div className="space-y-4">
      <StatCards summary={summary} />
      <Progress summary={summary} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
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

export function Dashboard() {
  const { data, error, reload } = useApi<DashboardSummary>("/dashboard/summary");

  function renderContent() {
    if (error) {
      return (
        <div className="rounded-panel border border-line bg-white">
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
        <div className="rounded-panel border border-line bg-white">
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
      <PageHeader title="Dashboard" description="Here's your task overview today.">
        <Link href="/tasks/new" className={buttonClass()}>
          <Plus className="size-4" aria-hidden />
          New Task
        </Link>
      </PageHeader>
      {renderContent()}
    </>
  );
}
