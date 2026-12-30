"use client";

import {
  ArrowUpRight,
  CalendarClock,
  CircleCheck,
  CircleDashed,
  MessagesSquare,
  SquarePen,
  UserRoundSearch,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { useChat } from "./chat-provider";
import { Composer } from "./composer";
import { Conversation, LAST_QUESTION_ID } from "./conversation";

type Suggestion = {
  label: string;
  /** The first words of a question that still needs a task title */
  start?: string;
  icon: LucideIcon;
  color: string;
};

const SUGGESTIONS: Suggestion[] = [
  {
    label: "Show all incomplete tasks.",
    icon: CircleDashed,
    color: "bg-[#cfe3ff] text-todo-ink",
  },
  { label: "Which tasks have deadlines today?", icon: CalendarClock, color: "bg-sun text-coal" },
  {
    label: "How many tasks are completed?",
    icon: CircleCheck,
    color: "bg-[#cdebc6] text-done-ink",
  },
  {
    label: "Who is assigned to a specific task?",
    start: "Who is assigned to the task ",
    icon: UserRoundSearch,
    color: "bg-white text-ink",
  },
];

type WelcomeProps = { onPick: (suggestion: Suggestion) => void };

function Welcome({ onPick }: WelcomeProps) {
  return (
    <div className="grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <section className="flex gap-4 rounded-panel bg-coal p-5 text-white shadow-panel sm:p-8 lg:flex-col lg:justify-between lg:gap-8">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-panel bg-sun text-coal max-sm:size-11 max-sm:rounded-control">
          <MessagesSquare className="size-7" aria-hidden />
        </span>
        <div>
          <h2 className="text-3xl leading-9 font-extrabold tracking-tight text-balance max-sm:text-xl max-sm:leading-7">
            What do you want to know?
          </h2>
          <p className="mt-3 max-w-[45ch] leading-6 text-mist max-sm:mt-1.5">
            I look up every answer in your team&apos;s tasks. I can read them, but not change
            them.
          </p>
        </div>
      </section>
      <ul aria-label="Suggested questions" className="grid grid-cols-2 gap-3 sm:gap-4">
        {SUGGESTIONS.map((suggestion) => (
          <li key={suggestion.label}>
            <button
              type="button"
              onClick={() => onPick(suggestion)}
              className={`group flex h-full min-h-36 w-full flex-col justify-between gap-5 rounded-panel p-5 text-left max-sm:min-h-30 max-sm:gap-3 max-sm:p-4 shadow-panel transition duration-300 ease-out-quint hover:-translate-y-1 active:translate-y-0 ${suggestion.color}`}
            >
              <span className="flex w-full items-start justify-between">
                <suggestion.icon className="size-6" aria-hidden />
                <ArrowUpRight
                  className="size-5 opacity-50 transition duration-300 ease-out-quint group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  aria-hidden
                />
              </span>
              <span className="text-lg leading-6 font-bold tracking-tight max-sm:text-base max-sm:leading-5.5">
                {suggestion.label}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Assistant() {
  const { messages, pending, error, ask, retry, clear } = useChat();
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const empty = messages.length === 0;

  useEffect(() => {
    // A long answer is read from the top, so the question stays in view rather than the end.
    document.getElementById(LAST_QUESTION_ID)?.scrollIntoView({ block: "start" });
  }, [messages, pending, error]);

  function send(question: string) {
    ask(question);
    setDraft("");
    input.current?.focus();
  }

  function pick({ label, start }: Suggestion) {
    if (!start) return send(label);
    setDraft(start);
    input.current?.focus();
  }

  function startOver() {
    clear();
    input.current?.focus();
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col">
      <PageHeader title="AI Assistant" description="Ask anything about your tasks.">
        {!empty && (
          <Button variant="secondary" onClick={startOver} disabled={pending}>
            <SquarePen className="size-4" aria-hidden />
            New chat
          </Button>
        )}
      </PageHeader>

      <div className="flex-1">
        {empty ? (
          <Welcome onPick={pick} />
        ) : (
          <Conversation messages={messages} pending={pending} />
        )}
        {error && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <FormError>{error}</FormError>
            <Button variant="secondary" onClick={retry}>
              Try again
            </Button>
          </div>
        )}
      </div>

      <div className="sticky bottom-(--bottom-nav) -mb-8 bg-canvas pt-4 pb-4 max-md:pb-9">
        {!empty && (
          <ul
            aria-label="Suggested questions"
            className="mb-3 flex gap-2 [scrollbar-width:none] max-md:-mx-4 max-md:overflow-x-auto max-md:px-4 sm:max-md:-mx-6 sm:max-md:px-6 md:flex-wrap"
          >
            {SUGGESTIONS.map((suggestion) => (
              <li key={suggestion.label} className="shrink-0">
                <button
                  type="button"
                  onClick={() => pick(suggestion)}
                  // An unfinished question can be started while the assistant answers.
                  disabled={pending && !suggestion.start}
                  className="h-10 rounded-full bg-white px-3.5 text-[13px] font-semibold shadow-panel transition hover:bg-sun active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50"
                >
                  {suggestion.label}
                </button>
              </li>
            ))}
          </ul>
        )}
        <Composer
          inputRef={input}
          value={draft}
          onChange={setDraft}
          onSend={send}
          busy={pending}
        />
        <p className="mt-2 text-xs leading-5 text-muted">
          Answers use your team&apos;s current tasks. Questions and matching task details are
          sent to Google Gemini.
        </p>
      </div>
    </div>
  );
}
