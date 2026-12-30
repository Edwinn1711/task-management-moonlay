"use client";

import { CloudOff, Columns3, ListTodo, Plus, Rows3, Search, SearchX } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { Message } from "@/components/ui/message";
import { PageHeader } from "@/components/ui/page-header";
import { Segmented } from "@/components/ui/segmented";
import { errorMessage } from "@/lib/api";
import { rememberList } from "@/lib/last-list";
import type { Task, TaskPage, User } from "@/lib/types";
import { useApi, useLiveApi } from "@/lib/use-api";
import { DeleteTaskDialog } from "./delete-task-dialog";
import { Pagination } from "./pagination";
import { SavedBoard } from "./saved-board";
import { StatusOptions } from "./status";
import { TaskTable } from "./task-table";

const PAGE_SIZE = 10;
// The board has no pages. This is the most the API returns at once.
const BOARD_SIZE = 100;
const SEARCH_DELAY_MS = 300;
const FILTERS = ["search", "status", "assignee_id"];
const VIEWS = [
  { value: "table", label: "Table", icon: Rows3 },
  { value: "board", label: "Board", icon: Columns3 },
] as const;

/** View, filters, sorting and page live in the URL, so Back, reload and shared links work. */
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
    <div role="search" className="relative w-full sm:w-auto sm:flex-1 sm:min-w-44">
      <Search
        className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted"
        aria-hidden
      />
      <Input
        type="search"
        aria-label="Search tasks by title"
        placeholder="Search tasks"
        maxLength={200}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="pl-10"
      />
    </div>
  );
}

export function TaskList() {
  const { params, update } = useListParams();
  const board = params.get("view") === "board";
  const pageSize = board ? BOARD_SIZE : PAGE_SIZE;
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1") || 1);
  const hasFilters = FILTERS.some((name) => params.has(name));

  const query = new URLSearchParams(params);
  query.set("page", String(page));
  query.set("page_size", String(pageSize));
  query.delete("view");
  const tasks = useLiveApi<TaskPage>(`/tasks?${query}`);
  const users = useApi<User[]>("/users");
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  // The page can end up past the end, for example after deleting its last task.
  const { data, loading } = tasks;
  const lastPage = data ? Math.max(1, Math.ceil(data.total / pageSize)) : page;
  const pastTheEnd = !loading && page > lastPage;
  useEffect(() => {
    if (pastTheEnd) update({ page: String(lastPage) });
  });

  useEffect(() => rememberList(params.size ? `/tasks?${params}` : "/tasks"), [params]);

  const replaceTask = (changed: Task) =>
    tasks.setData((current) => ({
      ...current,
      items: current.items.map((task) => (task.id === changed.id ? changed : task)),
    }));

  const clearFilters = () => update(Object.fromEntries(FILTERS.map((name) => [name, ""])));

  function renderMessage() {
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
    return null;
  }

  function renderTasks() {
    if (board) {
      return (
        <>
          <SavedBoard tasks={data?.items} onChanged={replaceTask} />
          {data && data.total > data.items.length && (
            <p className="mt-4 text-muted">
              Showing the first {data.items.length} of {data.total} tasks. Search or filter to see
              the others.
            </p>
          )}
        </>
      );
    }
    return (
      <div className="panel overflow-hidden">
        <TaskTable tasks={data?.items} onChanged={replaceTask} onDelete={setTaskToDelete} />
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

  const message = renderMessage();
  return (
    <>
      <PageHeader title="All Tasks" description="Manage and track your tasks.">
        <Link href="/tasks/new" className={buttonClass("primary", "max-md:hidden")}>
          <Plus className="size-4" aria-hidden />
          New Task
        </Link>
      </PageHeader>

      <div className="mb-5 flex flex-wrap gap-2.5">
        <div className="max-sm:w-full">
          <Segmented
            label="View"
            options={[...VIEWS]}
            value={board ? "board" : "table"}
            // Each column of the board is a status, so that filter has no use there.
            onChange={(view) => update(view === "board" ? { view, status: "" } : { view: "" })}
          />
        </div>
        <SearchField
          value={params.get("search") ?? ""}
          onChange={(search) => update({ search })}
        />
        {!board && (
          <Select
            aria-label="Filter by status"
            value={params.get("status") ?? ""}
            onChange={(event) => update({ status: event.target.value })}
            className="flex-1 sm:w-36 sm:flex-none"
          >
            <option value="">All statuses</option>
            <StatusOptions />
          </Select>
        )}
        <Select
          aria-label="Filter by assignee"
          value={params.get("assignee_id") ?? ""}
          onChange={(event) => update({ assignee_id: event.target.value })}
          className="flex-1 sm:w-40 sm:flex-none"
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
          className="w-full sm:w-50"
        >
          <option value="deadline_asc">Earliest deadline</option>
          <option value="deadline_desc">Latest deadline</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </Select>
      </div>

      {message ? (
        <div className="panel">{message}</div>
      ) : (
        // Waits a moment before fading, so a quick reload doesn't flicker
        <div
          aria-busy={loading}
          className={data && loading ? "opacity-60 transition-opacity delay-200" : ""}
        >
          {renderTasks()}
        </div>
      )}

      <DeleteTaskDialog
        task={taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onDeleted={tasks.reload}
      />
    </>
  );
}
