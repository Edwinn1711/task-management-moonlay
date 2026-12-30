import { Check } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-sun text-coal">
        <Check className="size-5" strokeWidth={3} aria-hidden />
      </span>
      <span className={compact ? "sr-only lg:not-sr-only" : ""}>TaskFlow</span>
    </span>
  );
}
