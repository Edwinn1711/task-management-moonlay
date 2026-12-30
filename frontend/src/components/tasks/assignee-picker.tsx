"use client";

import { Check, Search } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/field";
import type { User } from "@/lib/types";

// With more people than this, looking for a name is quicker than reading them all.
const SEARCH_FROM = 9;

type Props = { users: User[]; value: string; invalid: boolean; onChange: (id: string) => void };

export function AssigneePicker({ users, value, invalid, onChange }: Props) {
  const [search, setSearch] = useState("");
  const needle = search.trim().toLowerCase();
  const matches = users.filter((user) => user.name.toLowerCase().includes(needle));

  return (
    <div className="space-y-2.5">
      {users.length >= SEARCH_FROM && (
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted"
            aria-hidden
          />
          <Input
            type="search"
            aria-label="Search people"
            placeholder="Search people"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            // Enter would submit the form.
            onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
            className="pl-10"
          />
        </div>
      )}
      <div className="-m-1 grid max-h-88 grid-cols-2 gap-2 overflow-y-auto p-1 max-[400px]:grid-cols-1 sm:grid-cols-3">
        {matches.map((user) => (
          <button
            key={user.id}
            type="button"
            aria-pressed={user.id === value}
            title={user.email}
            onClick={() => onChange(user.id)}
            className={`flex min-h-12 min-w-0 items-center gap-2 rounded-control px-2.5 py-2 text-left font-medium ring-1 transition ring-inset hover:bg-canvas active:scale-[0.98] aria-pressed:bg-sun-soft aria-pressed:ring-2 aria-pressed:ring-coal ${invalid ? "ring-danger-ink" : "ring-line-strong"}`}
          >
            <Avatar name={user.name} />
            <span className="min-w-0 flex-1 truncate">{user.name}</span>
            {user.id === value && <Check className="size-4 shrink-0" aria-hidden />}
          </button>
        ))}
      </div>
      {matches.length === 0 && <p className="text-muted">No one matches that name.</p>}
    </div>
  );
}
