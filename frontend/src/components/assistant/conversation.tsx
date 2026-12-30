"use client";

import { MessagesSquare } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import type { ChatMessage } from "@/lib/types";
import { Answer } from "./answer";

export const LAST_QUESTION_ID = "last-question";
const SLOW_AFTER_MS = 8000;
const ENTER = "transition duration-400 ease-out-quint starting:translate-y-3 starting:opacity-0";

function AssistantRow({ children }: { children: ReactNode }) {
  return (
    <li className={`flex items-start gap-3 sm:pr-12 ${ENTER}`}>
      <span className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-control bg-coal text-sun max-sm:hidden">
        <MessagesSquare className="size-4" strokeWidth={1.75} aria-hidden />
      </span>
      <div className="panel min-w-0 rounded-tl-md px-5 py-3.5 leading-6 wrap-anywhere">
        <span className="sr-only">Assistant: </span>
        {children}
      </div>
    </li>
  );
}

/** Free AI models sometimes need much longer than usual, so a long wait gets an explanation. */
function Waiting() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <span className="flex items-center gap-3 text-muted">
      <span className="flex gap-1" aria-hidden>
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-2 animate-bounce rounded-full bg-sun-dark"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
      {slow ? "Still checking. The AI service is slow right now." : "Checking your tasks"}
    </span>
  );
}

type Props = { messages: ChatMessage[]; pending: boolean };

export function Conversation({ messages, pending }: Props) {
  const lastQuestion = messages.findLastIndex((message) => message.role === "user");
  return (
    <ol role="log" aria-label="Conversation" className="space-y-4">
      {messages.map((message, index) =>
        message.role === "user" ? (
          <li
            key={index}
            id={index === lastQuestion ? LAST_QUESTION_ID : undefined}
            className={`flex scroll-mt-22 justify-end pl-10 ${ENTER}`}
          >
            <p className="min-w-0 rounded-panel rounded-tr-md bg-coal px-5 py-3 leading-6 wrap-anywhere whitespace-pre-line text-white">
              <span className="sr-only">You: </span>
              {message.content}
            </p>
          </li>
        ) : (
          <AssistantRow key={index}>
            <Answer text={message.content} tasks={message.tasks ?? []} />
          </AssistantRow>
        ),
      )}
      {pending && (
        <AssistantRow>
          <Waiting />
        </AssistantRow>
      )}
    </ol>
  );
}
