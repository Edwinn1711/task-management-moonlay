import { ChevronDown, CircleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

// 16px text on phones: iOS zooms the page when a smaller field gets focus.
const CONTROL =
  "max-sm:text-base w-full rounded-control border bg-white px-3.5 text-ink placeholder:text-muted transition focus:border-ink focus:ring-4 focus:ring-sun/60 focus:outline-none disabled:bg-canvas disabled:text-muted";

function controlClass(invalid: boolean, className = "") {
  const border = invalid ? "border-danger-ink" : "border-line-strong hover:border-muted";
  return `${CONTROL} ${border} ${className}`;
}

/** Accessibility attributes that tie a control to its error message. */
function errorProps(id: string | undefined, error: string | undefined) {
  return error ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {};
}

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
};

export function Field({ id, label, error, optional, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-semibold">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {error && <FieldError id={id}>{error}</FieldError>}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-danger-ink">
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      {children}
    </p>
  );
}

/** Like Field, for a choice that is made with several buttons. */
export function FieldGroup({ id, label, error, children }: Omit<FieldProps, "optional">) {
  return (
    <fieldset id={id} tabIndex={-1} aria-describedby={error ? `${id}-error` : undefined} className="min-w-0 outline-none">
      <legend className="mb-2 font-semibold">{label}</legend>
      {children}
      {error && <FieldError id={id}>{error}</FieldError>}
    </fieldset>
  );
}

export function Input({ error, className, ...props }: ComponentProps<"input"> & { error?: string }) {
  return (
    <input
      className={controlClass(!!error, `h-11 ${className ?? ""}`)}
      {...errorProps(props.id, error)}
      {...props}
    />
  );
}

export function Textarea({ error, ...props }: ComponentProps<"textarea"> & { error?: string }) {
  return (
    <textarea
      className={controlClass(!!error, "min-h-32 resize-y py-2.5 leading-6")}
      {...errorProps(props.id, error)}
      {...props}
    />
  );
}

type SelectProps = ComponentProps<"select"> & {
  error?: string;
  /** Shown before the text, for example an avatar */
  leading?: ReactNode;
};

export function Select({ error, leading, className, children, ...props }: SelectProps) {
  return (
    <span className={`relative block ${className ?? ""}`}>
      {leading && (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
          {leading}
        </span>
      )}
      <select
        className={controlClass(!!error, `h-11 pr-9 ${leading ? "pl-12" : ""}`)}
        {...errorProps(props.id, error)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-3.5 right-3 size-4 text-muted"
        aria-hidden
      />
    </span>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-control bg-danger-soft px-3.5 py-3 text-danger-ink"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      {children}
    </p>
  );
}
