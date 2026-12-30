import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = { page: number; pageSize: number; total: number; onChange: (page: number) => void };

const BUTTON =
  "flex size-10 items-center justify-center rounded-control bg-canvas transition hover:bg-line active:scale-95 disabled:pointer-events-none disabled:opacity-40";

export function Pagination({ page, pageSize, total, onChange }: Props) {
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const first = (page - 1) * pageSize + 1;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-4 px-5 py-3.5">
      <p className="text-muted tabular-nums">
        {first} to {Math.min(page * pageSize, total)} of {total}{" "}
        {total === 1 ? "task" : "tasks"}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={BUTTON}
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <span className="px-1 whitespace-nowrap tabular-nums">
          Page {page} of {lastPage}
        </span>
        <button
          type="button"
          className={BUTTON}
          aria-label="Next page"
          disabled={page >= lastPage}
          onClick={() => onChange(page + 1)}
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
    </nav>
  );
}
