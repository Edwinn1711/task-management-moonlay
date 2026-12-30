"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "./button";

type Props = {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  loading: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

/** Confirmation for a destructive action. The browser handles focus and Escape. */
export function ConfirmDialog(props: Props) {
  const { open, title, description, confirmLabel, loading, onConfirm, onClose } = props;
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open) dialog?.showModal();
    else dialog?.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      // The browser reports a close a moment later, when the dialog may be open again.
      onClose={(event) => !event.currentTarget.open && onClose()}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-dialog bg-white p-6 text-ink shadow-overlay max-sm:mb-4"
    >
      <h2 id={`${id}-title`} className="text-lg font-bold">
        {title}
      </h2>
      <div id={`${id}-description`} className="mt-1.5 leading-6 break-words text-muted">
        {description}
      </div>
      <div className="mt-6 flex justify-end gap-2 max-sm:*:flex-1">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
