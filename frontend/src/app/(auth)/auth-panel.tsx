import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  description: string;
  /** The way to the other page, for people who came to the wrong one */
  other: { question: string; label: string; href: string };
  children: ReactNode;
};

export function AuthPanel({ title, description, other, children }: Props) {
  return (
    <div className="mx-auto w-full max-w-sm transition duration-500 ease-out-quint starting:translate-y-3 starting:opacity-0">
      <h1 className="text-[32px] leading-10 font-extrabold tracking-tight">{title}</h1>
      <p className="mt-1.5 text-muted">{description}</p>
      {children}
      <p className="mt-7 text-center text-muted">
        {other.question}{" "}
        <Link
          href={other.href}
          className="rounded-md font-semibold text-ink underline decoration-sun decoration-3 underline-offset-4 transition-colors hover:decoration-ink"
        >
          {other.label}
        </Link>
      </p>
    </div>
  );
}
