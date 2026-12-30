"use client";

import { CloudOff, ListTodo, Plus, Search, SearchX } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { Message } from "@/components/ui/message";
import { PageHeader } from "@/components/ui/page-header";
import { errorMessage } from "@/lib/api";
import type { Task, TaskPage, User } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { DeleteTaskDialog } from "./delete-task-dialog";
import { Pagination } from "./pagination";
import { StatusOptions } from "./status";
import { TaskTable } from "./task-table";

const PAGE_SIZE = 10;
const SEARCH_DELAY_MS = 300;
const FILTERS = ["search", "status", "assignee_id"];

/** Filters, sorting and page live in the URL, so Back, reload and shared links work. */
function useListParams() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    // Any other change makes the old page number meaningless.
    if (!("page" in changes)) next.delete("page");
    router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
  }

  return { params, update };
}

function SearchField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);
  const [submitted, setSubmitted] = useState(value);

  // Follow the URL when it changes from outside, for example by Back or "Clear
  // filters". A change this field submitted itself must not undo newer typing.
  if (value !== seen) {
    setSeen(value);
    if (value !== submitted) {
      setSubmitted(value);
      setText(value);
    }
  }

  useEffect(() => {
    const search = text.trim();
    if (search === submitted) return;
    const timer = setTimeout(() => {
      setSubmitted(search);
      onChange(search);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  });

  return (
    <div role="search" className="relative w-full sm:w-auto sm:flex-1 lg:w-64 lg:flex-none">
      <Search
        className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted"
        aria-hidden
      />
      <Input
        type="search"
        aria-label="Search tasks by title"
        placeholder="Search tasks"
        maxLength={200}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="pl-9"
      />
    </div>
  );
}

export function TaskList() {
  const { params, update } = useListParams();
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1") || 1);
  const hasFilters = FILTERS.some((name) => params.has(name));

  const query = new URLSearchParams(params);
  query.set("page", String(page));
  query.set("page_size", String(PAGE_SIZE));
  const tasks = useApi<TaskPage>(`/tasks?${query}`);
  const users = useApi<User[]>("/users");
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  // The page can end up past the end, for example after deleting its last task.
  const { data, loading } = tasks;
  const lastPage = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : page;
  const pastTheEnd = !loading && page > lastPage;
  useEffect(() => {
    if (pastTheEnd) update({ page: String(lastPage) });
  });

  const clearFilters = () => update(Object.fromEntries(FILTERS.map((name) => [name, ""])));

  function renderContent() {
    if (tasks.error) {
      return (
        <Message
          icon={CloudOff}
          title="Tasks didn't load"
          description={errorMessage(tasks.error)}
        >
          <Button onClick={tasks.reload}>Try again</Button>
          {hasFilters && (
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </Message>
      );
    }
    if (data?.total === 0 && hasFilters) {
      return (
        <Message
          icon={SearchX}
          title="No matching tasks"
          description="Try a different search, or clear the filters to see every task."
        >
          <Button variant="secondary" onClick={clearFilters}>
            Clear filters
          </Button>
        </Message>
      );
    }
    if (data?.total === 0) {
      return (
        <Message
          icon={ListTodo}
          title="No tasks yet"
          description="Create the first task and assign it to someone on your team."
        >
          <Link href="/tasks/new" className={buttonClass()}>
            New Task
          </Link>
        </Message>
      );
    }
    return (
      <div aria-busy={loading} className={data && loading ? "opacity-60 transition-opacity" : ""}>
        <TaskTable tasks={data?.items} onChanged={tasks.reload} onDelete={setTaskToDelete} />
        {data && (
          <div className="border-t border-line">
            <Pagination
              page={data.page}
              pageSize={PAGE_SIZE}
              total={data.total}
              onChange={(next) => update({ page: String(next) })}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <PageHeader title="All Tasks" description="Manage and track your tasks.">
        <Link href="/tasks/new" className={buttonClass()}>
          <Plus className="size-4" aria-hidden />
          New Task
        </Link>
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-2">
        <SearchField
          value={params.get("search") ?? ""}
          onChange={(search) => update({ search })}
        />
        <Select
          aria-label="Filter by status"
          value={params.get("status") ?? ""}
          onChange={(event) => update({ status: event.target.value })}
          className="w-[calc(50%-0.25rem)] sm:w-40"
        >
          <option value="">All statuses</option>
          <StatusOptions />
        </Select>
        <Select
          aria-label="Filter by assignee"
          value={params.get("assignee_id") ?? ""}
          onChange={(event) => update({ assignee_id: event.target.value })}
          className="w-[calc(50%-0.25rem)] sm:w-44"
        >
          <option value="">All assignees</option>
          {users.data?.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Sort tasks"
          value={params.get("sort") ?? "deadline_asc"}
          onChange={(event) => update({ sort: event.target.value })}
          className="w-full sm:w-52 lg:ml-auto"
        >
          <option value="deadline_asc">Deadline: earliest first</option>
          <option value="deadline_desc">Deadline: latest first</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </Select>
      </div>

      <div className="overflow-hidden rounded-panel border border-line bg-white">
        {renderContent()}
      </div>

      <DeleteTaskDialog
        task={taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onDeleted={tasks.reload}
      />
    </>
  );
}
