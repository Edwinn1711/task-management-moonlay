"use client";

import {
  Columns3,
  CornerDownLeft,
  LoaderCircle,
  MessagesSquare,
  Search,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useChat } from "@/components/assistant/chat-provider";
import { Deadline } from "@/components/tasks/deadline";
import { Avatar } from "@/components/ui/avatar";
import { errorMessage } from "@/lib/api";
import type { TaskPage } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { ADD_TASK, ASSISTANT, DASHBOARD, TASKS } from "./nav-links";

const SEARCH_DELAY_MS = 200;
const PAGES = [
  DASHBOARD,
  TASKS,
  { href: "/tasks?view=board", label: "Task Board", icon: Columns3 },
  ADD_TASK,
  ASSISTANT,
];

type Option = {
  id: string;
  group: string;
  leading: ReactNode;
  label: string;
  trailing?: ReactNode;
  run: () => void;
};

function OptionIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex size-7 shrink-0 items-center justify-center">
      <Icon className="size-5" aria-hidden />
    </span>
  );
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { ask, pending } = useChat();
  const listId = useId();
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(0);
  const query = text.trim();

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const { data, error, loading } = useApi<TaskPage>(
    `/tasks?${new URLSearchParams(search ? { search, page_size: "6" } : { sort: "newest", page_size: "5" })}`,
  );
  const searching = loading || search !== query;

  const open = (href: string) => () => {
    onClose();
    router.push(href);
  };
  const matches = (label: string) => label.toLowerCase().includes(query.toLowerCase());

  const options: Option[] = [
    ...PAGES.filter(({ label }) => matches(label)).map(({ href, label, icon }) => ({
      id: href,
      group: "Go to",
      leading: <OptionIcon icon={icon} />,
      label,
      run: open(href),
    })),
    // Until the new results are here, only the earlier ones that still fit are shown.
    ...(data?.items ?? [])
      .filter(({ title }) => matches(title))
      .map((task) => ({
        id: task.id,
        group: query ? "Tasks" : "Newest tasks",
        leading: <Avatar name={task.assignee.name} />,
        label: task.title,
        trailing: <Deadline task={task} />,
        run: open(`/tasks/${task.id}`),
      })),
  ];
  if (query) {
    options.push({
      id: "all",
      group: "More",
      leading: <OptionIcon icon={Search} />,
      label: `Show every task with “${query}”`,
      run: open(`/tasks?${new URLSearchParams({ search: query })}`),
    });
    if (!pending) {
      options.push({
        id: "ask",
        group: "More",
        leading: <OptionIcon icon={MessagesSquare} />,
        label: `Ask the AI Assistant “${query}”`,
        run: () => {
          ask(query);
          open(ASSISTANT.href)();
        },
      });
    }
  }
  const current = Math.min(active, options.length - 1);
  const optionId = (index: number) => `${listId}-${index}`;

  useEffect(() => {
    document.getElementById(`${listId}-${current}`)?.scrollIntoView({ block: "nearest" });
  }, [listId, current]);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((current + step + options.length) % options.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      options[current]?.run();
    }
  }

  return (
    <div className="flex max-h-[inherit] flex-col">
      <div className="flex items-center gap-3 border-b border-line px-5">
        {searching ? (
          <LoaderCircle className="size-5 shrink-0 animate-spin text-muted" aria-hidden />
        ) : (
          <Search className="size-5 shrink-0 text-muted" aria-hidden />
        )}
        <input
          type="text"
          role="combobox"
          aria-label="Find a task or page"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={options.length > 0 ? optionId(current) : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="Find a task or page"
          maxLength={200}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setActive(0);
          }}
          onKeyDown={handleKeyDown}
          className="h-15 min-w-0 flex-1 text-base font-medium outline-none placeholder:font-normal placeholder:text-muted"
        />
        <button
          type="button"
          onClick={onClose}
          className="h-9 rounded-control bg-canvas px-3 text-[13px] font-semibold transition-colors hover:bg-line"
        >
          Close
        </button>
      </div>
      <ul id={listId} role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto p-2">
        {options.map(({ id, group, leading, label, trailing, run }, index) => (
          <li key={id} role="presentation">
            {group !== options[index - 1]?.group && (
              <p className="px-3 pt-3 pb-1.5 text-[13px] font-semibold text-muted" aria-hidden>
                {group}
              </p>
            )}
            <div
              id={optionId(index)}
              role="option"
              aria-selected={index === current}
              // Moving, not entering: a list that scrolls under a resting mouse selects nothing.
              onMouseMove={() => setActive(index)}
              onClick={run}
              className="group flex min-h-12 cursor-pointer items-center gap-3 rounded-control px-3 py-2 aria-selected:bg-sun-soft"
            >
              {leading}
              <span className="min-w-0 flex-1 truncate font-semibold">{label}</span>
              {trailing && <span className="shrink-0 text-[13px] tabular-nums">{trailing}</span>}
              <CornerDownLeft
                className="size-4 shrink-0 opacity-0 group-aria-selected:opacity-60 max-md:hidden"
                aria-hidden
              />
            </div>
          </li>
        ))}
      </ul>
      {error !== undefined && (
        <p role="alert" className="border-t border-line px-5 py-3 text-danger-ink">
          {errorMessage(error)}
        </p>
      )}
    </div>
  );
}

/** Finds tasks and pages from anywhere, with Ctrl+K or the button in the top bar. */
export function QuickSearch() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  useEffect(() => {
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      const shortcut = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey;
      if (!shortcut || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      // Not on top of another dialog, such as the one that confirms a delete
      if (document.querySelector("dialog[open]") !== null) setOpen(false);
      else setOpen(true);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Find a task or page"
        aria-keyshortcuts="Control+K"
        aria-haspopup="dialog"
        className="flex h-11 items-center gap-2.5 rounded-control bg-white text-muted shadow-panel transition hover:-translate-y-0.5 hover:text-ink active:translate-y-0 active:scale-[0.98] max-md:w-11 max-md:justify-center max-md:text-ink md:w-64 md:px-3.5 lg:w-80"
      >
        <Search className="size-5 shrink-0 md:size-4" aria-hidden />
        <span className="max-md:hidden">Find a task or page</span>
        <kbd className="ml-auto rounded-md bg-canvas px-2 py-0.5 font-sans text-xs font-semibold max-md:hidden">
          Ctrl K
        </kbd>
      </button>
      <dialog
        ref={dialog}
        // The browser reports a close a moment later, when the dialog may be open again.
        onClose={(event) => !event.currentTarget.open && close()}
        // The dialog has no padding, so a click on it and not on its content is on the backdrop.
        onClick={(event) => event.target === event.currentTarget && close()}
        aria-label="Quick search"
        className="mx-auto mt-3 max-h-[70dvh] w-[min(40rem,calc(100vw-1.5rem))] overflow-hidden rounded-dialog bg-white text-ink shadow-overlay sm:mt-[12dvh]"
      >
        {open && <SearchPanel onClose={close} />}
      </dialog>
    </>
  );
}
