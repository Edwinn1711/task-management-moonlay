"use client";

import { ChevronRight, LogOut, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { FormEvent, ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/field";
import type { User } from "@/lib/types";
import { Notifications } from "./notifications";
import { useLogout } from "./use-logout";

function Breadcrumb({ pathname }: { pathname: string }) {
  if (pathname === "/dashboard") return <p className="font-medium">Dashboard</p>;
  if (pathname === "/assistant") return <p className="font-medium">AI Assistant</p>;
  if (pathname === "/tasks") return <p className="font-medium">Tasks</p>;
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5">
        <li>
          <Link href="/tasks" className="text-muted hover:text-ink">
            Tasks
          </Link>
        </li>
        <ChevronRight className="size-4 text-muted" aria-hidden />
        <li aria-current="page" className="font-medium whitespace-nowrap">
          {pathname === "/tasks/new" ? "Add Task" : "Task Details"}
        </li>
      </ol>
    </nav>
  );
}

function GlobalSearch() {
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = String(new FormData(event.currentTarget).get("search")).trim();
    if (search) router.push(`/tasks?${new URLSearchParams({ search })}`);
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative hidden w-72 md:block">
      <Search
        className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted"
        aria-hidden
      />
      <Input
        type="search"
        name="search"
        aria-label="Search all tasks"
        placeholder="Search all tasks"
        className="pl-9"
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
        className="rounded-full"
      >
        <Avatar name={user.name} size="md" />
      </button>
      <div
        id="user-menu"
        popover="auto"
        className="fixed inset-auto top-13 right-4 m-0 w-60 rounded-panel border border-line bg-white p-1.5 text-ink shadow-overlay sm:right-6 lg:right-8"
      >
        <div className="px-2.5 py-2">
          <p className="truncate font-medium">{user.name}</p>
          <p className="truncate text-muted">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          disabled={loggingOut}
          className="flex h-9 w-full items-center gap-2.5 rounded-control px-2.5 hover:bg-canvas disabled:opacity-60"
        >
          <LogOut className="size-4 text-muted" aria-hidden />
          Logout
        </button>
      </div>
    </>
  );
}

export function TopBar({ user, menuButton }: { user: User; menuButton: ReactNode }) {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-line bg-white px-4 sm:px-6 lg:px-8">
      {menuButton}
      <Breadcrumb pathname={pathname} />
      <div className="ml-auto flex items-center gap-3">
        {/* The task list has its own search field */}
        {pathname !== "/tasks" && <GlobalSearch />}
        <Notifications />
        <UserMenu user={user} />
      </div>
    </header>
  );
}
