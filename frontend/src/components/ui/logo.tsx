import { Check } from "lucide-react";

export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-base font-semibold tracking-tight">
      <span className="flex size-7 items-center justify-center rounded-control bg-primary text-white">
        <Check className="size-4.5" strokeWidth={3} aria-hidden />
      </span>
      TaskFlow
    </span>
  );
}
