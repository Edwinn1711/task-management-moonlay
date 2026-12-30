"use client";

import { CircleAlert, CircleCheck, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

type Toast = { id: number; kind: "success" | "error"; message: string };
type ShowToast = (kind: Toast["kind"], message: string) => void;

const DURATION_MS = 4500;

const ToastContext = createContext<ShowToast | null>(null);

export function useToast(): ShowToast {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error("useToast must be used inside ToastProvider");
  return showToast;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback(
    (id: number) => setToasts((current) => current.filter((toast) => toast.id !== id)),
    [],
  );
  const showToast = useCallback<ShowToast>(
    (kind, message) => {
      const id = nextId.current++;
      setToasts((current) => [...current, { id, kind, message }]);
      setTimeout(() => dismiss(id), DURATION_MS);
    },
    [dismiss],
  );

  return (
    <ToastContext value={showToast}>
      {children}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-[calc(var(--bottom-nav,0px)+1rem)] max-md:bottom-[calc(var(--bottom-nav,0px)+2.25rem)] z-50 flex flex-col items-end gap-2"
      >
        <AnimatePresence initial={false}>
          {toasts.map(({ id, kind, message }) => (
            <motion.div
              key={id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", duration: 0.45, bounce: 0.25 }}
              className="pointer-events-auto flex max-w-sm items-start gap-2.5 rounded-control bg-coal py-3.5 pr-3 pl-4 text-white shadow-overlay"
            >
              {kind === "success" ? (
                <CircleCheck className="mt-0.5 size-4.5 shrink-0 text-done" aria-hidden />
              ) : (
                <CircleAlert className="mt-0.5 size-4.5 shrink-0 text-danger" aria-hidden />
              )}
              <p className="min-w-0 font-medium wrap-anywhere">{message}</p>
              <button
                type="button"
                onClick={() => dismiss(id)}
                aria-label="Dismiss"
                className="rounded-md p-1 text-mist transition-colors hover:text-white"
              >
                <X className="size-4" aria-hidden />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext>
  );
}
