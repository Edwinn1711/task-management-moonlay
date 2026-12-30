import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type Props = { icon: LucideIcon; title: string; description: string; children?: ReactNode };

/** Fills an area that has nothing to show: empty, not found, or failed to load. */
export function Message({ icon: Icon, title, description, children }: Props) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-panel bg-sun-soft">
        <Icon className="size-7" strokeWidth={1.75} aria-hidden />
      </span>
      <h2 className="mt-5 text-lg font-bold">{title}</h2>
      <p className="mt-1 max-w-sm leading-6 text-muted">{description}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <span className={`block animate-pulse rounded-lg bg-line ${className}`} />;
}
