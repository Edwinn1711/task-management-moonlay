"use client";

import { SendHorizontal } from "lucide-react";
import type { FormEvent, KeyboardEvent, RefObject } from "react";
import { MAX_LENGTH } from "./chat-provider";

type Props = {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (value: string) => void;
  onSend: (question: string) => void;
  /** A question can be typed, but not sent, while the assistant is answering */
  busy: boolean;
};

export function Composer({ inputRef, value, onChange, onSend, busy }: Props) {
  const question = value.trim();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (question && !busy) onSend(question);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      handleSubmit(event);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 rounded-panel border border-line-strong bg-white p-1.5 transition-colors focus-within:border-primary focus-within:outline-2 focus-within:outline-primary"
    >
      <textarea
        ref={inputRef}
        name="question"
        aria-label="Your question"
        placeholder="Ask about your tasks"
        rows={1}
        maxLength={MAX_LENGTH}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        className="field-sizing-content max-h-40 min-h-9 min-w-0 flex-1 resize-none px-2.5 py-1.5 leading-6 outline-none placeholder:text-muted max-sm:text-base"
      />
      <button
        type="submit"
        aria-label="Send"
        disabled={!question || busy}
        className="flex size-9 shrink-0 items-center justify-center rounded-control bg-primary text-white transition-colors hover:bg-primary-dark disabled:bg-slate-200 disabled:text-muted"
      >
        <SendHorizontal className="size-4" aria-hidden />
      </button>
    </form>
  );
}
