import { LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "bg-coal text-white hover:bg-coal-light",
  // For the main action on a coal surface, where the primary button would disappear
  accent: "bg-sun text-coal hover:bg-sun-dark",
  // The quieter action next to it
  "on-coal": "text-white ring-1 ring-white/30 ring-inset hover:bg-white/10 hover:ring-white",
  secondary: "bg-white text-ink ring-1 ring-line-strong ring-inset hover:bg-canvas hover:ring-ink",
  danger: "bg-danger-ink text-white hover:bg-[#8f1d17]",
  "danger-outline":
    "bg-white text-danger-ink ring-1 ring-line-strong ring-inset hover:bg-danger-soft hover:ring-danger-ink",
};

export type ButtonVariant = keyof typeof VARIANTS;

/** Button look, also used for links that act as the main action of a page. */
export function buttonClass(variant: ButtonVariant = "primary", className = "") {
  return `inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-control px-5 font-semibold whitespace-nowrap transition duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60 ${VARIANTS[variant]} ${className}`;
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
