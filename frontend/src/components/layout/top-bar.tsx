"use client";

import { LogOut, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/field";
import { Logo } from "@/components/ui/logo";
import { formatToday } from "@/lib/dates";
import type { User } from "@/lib/types";
import { Notifications } from "./notifications";
import { useLogout } from "./use-logout";

function GlobalSearch() {
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = String(new FormData(event.currentTarget).get("search")).trim();
    if (search) router.push(`/tasks?${new URLSearchParams({ search })}`);
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative hidden w-64 md:block lg:w-80">
      <Search
        className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted"
        aria-hidden
      />
      <Input
        type="search"
        name="search"
        aria-label="Search all tasks"
        placeholder="Search all tasks"
        className="pl-10"
      />
    </form>
  );
}

function UserMenu({ user }: { user: User }) {
  const { logout, loggingOut } = useLogout();
  return (
    <>
      <button
        type="button"
        popoverTarget="user-menu"
        aria-label="Account menu"
        className="rounded-full transition-transform hover:scale-105 active:scale-95 max-md:hidden"
      >
        <Avatar name={user.name} size="md" />
      </button>
      {/* Phones open this from the bottom navigation, so it appears just above it */}
      <div
        id="user-menu"
        popover="auto"
        className="fixed inset-auto top-19 right-6 m-0 w-72 rounded-panel bg-white p-2 text-ink shadow-overlay max-md:top-auto max-md:right-4 max-md:bottom-[calc(var(--bottom-nav)+2.25rem)] lg:right-8"
      >
        <div className="flex items-center gap-3 p-2.5">
          <Avatar name={user.name} size="md" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-[13px] text-muted">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          disabled={loggingOut}
          className="mt-1 flex h-11 w-full items-center gap-3 rounded-control px-3 font-medium transition-colors hover:bg-canvas disabled:opacity-60"
        >
          <LogOut className="size-4.5 text-muted" aria-hidden />
          Logout
        </button>
      </div>
    </>
  );
}

export function TopBar({ user }: { user: User }) {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-10 bg-canvas">
      <div className="mx-auto flex h-18 max-w-[1320px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/dashboard" className="rounded-control md:hidden">
          <Logo />
        </Link>
        <p className="font-medium text-muted max-md:hidden">{formatToday()}</p>
        <div className="ml-auto flex items-center gap-3">
          {/* The task list has its own search field */}
          {pathname !== "/tasks" && <GlobalSearch />}
          <Notifications />
          <UserMenu user={user} />
        </div>
      </div>
    </header>
  );
}
