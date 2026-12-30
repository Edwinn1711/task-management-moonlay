"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { useChat } from "./chat-provider";
import { Composer } from "./composer";
import { Conversation } from "./conversation";

const SUGGESTIONS = [
  { label: "Show all incomplete tasks." },
  { label: "How many tasks are completed?" },
  { label: "Which tasks have deadlines today?" },
  // Needs a task title, so this one only starts the question.
  { label: "Who is assigned to a specific task?", start: "Who is assigned to the task " },
];

export function Assistant() {
  const { messages, pending, error, ask, retry, clear } = useChat();
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const empty = messages.length === 0;

  useEffect(() => {
    if (!empty) window.scrollTo({ top: document.documentElement.scrollHeight });
  }, [empty, messages, pending, error]);

  function send(question: string) {
    ask(question);
    setDraft("");
    input.current?.focus();
  }

  function startQuestion(start: string) {
    setDraft(start);
    input.current?.focus();
  }

  function startOver() {
    clear();
    input.current?.focus();
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col">
      <PageHeader title="AI Assistant" description="Ask anything about your tasks.">
        {!empty && (
          <Button variant="secondary" onClick={startOver} disabled={pending}>
            New chat
          </Button>
        )}
      </PageHeader>

      <div className="flex-1">
        {empty ? (
          <section aria-labelledby="suggestions-title">
            <h2 id="suggestions-title" className="font-semibold">
              Try one of these
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map(({ label, start }) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => (start ? startQuestion(start) : send(label))}
                    className="h-full w-full rounded-panel border border-line bg-white px-4 py-3 text-left transition-colors hover:border-muted"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </section>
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

      <div className="sticky bottom-0 -mb-6 bg-canvas pt-4 pb-4">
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
