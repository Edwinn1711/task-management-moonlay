import { MessagesSquare } from "lucide-react";
import type { ReactNode } from "react";
import type { ChatMessage } from "@/lib/types";

/** Answers are plain text in which lines starting with "- " form a list. */
function AnswerText({ text }: { text: string }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const line of text.split("\n").filter((line) => line.trim())) {
    const list = /^\s*[-*•]\s+/.test(line);
    const content = list ? line.replace(/^\s*[-*•]\s+/, "") : line;
    const last = blocks.at(-1);
    if (last?.list === list) last.lines.push(content);
    else blocks.push({ list, lines: [content] });
  }
  return (
    <div className="space-y-2">
      {blocks.map(({ list, lines }, index) =>
        list ? (
          <ul key={index} className="list-disc space-y-1 pl-4.5 marker:text-muted">
            {lines.map((line, item) => (
              <li key={item}>{line}</li>
            ))}
          </ul>
        ) : (
          <p key={index} className="whitespace-pre-line">
            {lines.join("\n")}
          </p>
        ),
      )}
    </div>
  );
}

function AssistantRow({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-control bg-navy text-white max-sm:hidden">
        <MessagesSquare className="size-4" strokeWidth={1.75} aria-hidden />
      </span>
      <div className="min-w-0 rounded-panel border border-line bg-white px-4 py-2.5 leading-6 wrap-anywhere">
        <span className="sr-only">Assistant: </span>
        {children}
      </div>
    </li>
  );
}

type Props = { messages: ChatMessage[]; pending: boolean };

export function Conversation({ messages, pending }: Props) {
  return (
    <ol role="log" aria-label="Conversation" className="space-y-4">
      {messages.map((message, index) =>
        message.role === "user" ? (
          <li key={index} className="flex justify-end pl-10">
            <p className="min-w-0 rounded-panel bg-primary px-4 py-2.5 leading-6 wrap-anywhere whitespace-pre-line text-white">
              <span className="sr-only">You: </span>
              {message.content}
            </p>
          </li>
        ) : (
          <AssistantRow key={index}>
            <AnswerText text={message.content} />
          </AssistantRow>
        ),
      )}
      {pending && (
        <AssistantRow>
          <span className="animate-pulse text-muted">Checking your tasks…</span>
        </AssistantRow>
      )}
    </ol>
  );
}
