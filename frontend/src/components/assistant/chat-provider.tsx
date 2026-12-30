"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { api, errorMessage } from "@/lib/api";
import type { ChatMessage, Task } from "@/lib/types";

// Limits of POST /api/chat
const MAX_MESSAGES = 20;
export const MAX_LENGTH = 4000;

type Chat = {
  messages: ChatMessage[];
  /** Waiting for the assistant */
  pending: boolean;
  /** Why the last question has no answer */
  error: string | null;
  ask: (question: string) => void;
  retry: () => void;
  clear: () => void;
};

const ChatContext = createContext<Chat | null>(null);

/** The latest messages the API accepts, starting with a question. */
function recentMessages(messages: ChatMessage[]): ChatMessage[] {
  const recent = messages.slice(-MAX_MESSAGES);
  const firstQuestion = recent.findIndex((message) => message.role === "user");
  return recent
    .slice(firstQuestion)
    .map(({ role, content }) => ({ role, content: content.slice(0, MAX_LENGTH) }));
}

/** Keeps the conversation in memory: a reload or logout clears it. */
export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(conversation: ChatMessage[]) {
    setMessages(conversation);
    setPending(true);
    setError(null);
    try {
      const { reply, tasks } = await api<{ reply: string; tasks: Task[] }>("/chat", {
        method: "POST",
        body: { messages: recentMessages(conversation) },
      });
      setMessages([...conversation, { role: "assistant", content: reply, tasks }]);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  const chat: Chat = {
    messages,
    pending,
    error,
    ask: (question) => send([...messages, { role: "user", content: question }]),
    retry: () => send(messages),
    clear: () => {
      setMessages([]);
      setError(null);
    },
  };
  return <ChatContext value={chat}>{children}</ChatContext>;
}

export function useChat(): Chat {
  const chat = useContext(ChatContext);
  if (!chat) throw new Error("useChat needs a ChatProvider");
  return chat;
}
