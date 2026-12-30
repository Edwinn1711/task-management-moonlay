import { LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "bg-primary text-white hover:bg-primary-dark",
  secondary: "border border-line-strong bg-white text-ink hover:bg-canvas",
  danger: "bg-danger-ink text-white hover:bg-red-800",
  "danger-outline":
    "border border-line-strong bg-white text-danger-ink hover:border-danger-ink hover:bg-danger-soft",
};

export type ButtonVariant = keyof typeof VARIANTS;

/** Button look, also used for links that act as the main action of a page. */
export function buttonClass(variant: ButtonVariant = "primary", className = "") {
  return `inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-control px-3.5 font-medium whitespace-nowrap transition-colors disabled:opacity-60 ${VARIANTS[variant]} ${className}`;
}

type Props = ComponentProps<"button"> & { variant?: ButtonVariant; loading?: boolean };

export function Button({
  variant,
  loading = false,
  className,
  disabled,
  children,
  type = "button",
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={buttonClass(variant, className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
