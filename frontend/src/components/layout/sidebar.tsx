"use client";

import { LayoutDashboard, ListTodo, LogOut, MessagesSquare, SquarePlus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "@/components/ui/logo";
import type { User } from "@/lib/types";
import { useLogout } from "./use-logout";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tasks", label: "Tasks", icon: ListTodo },
  { href: "/tasks/new", label: "Add Task", icon: SquarePlus },
  { href: "/assistant", label: "AI Assistant", icon: MessagesSquare },
];

/** The most specific link that contains the page: /tasks/new is not also "Tasks". */
function activeHref(pathname: string): string | undefined {
  return LINKS.map((link) => link.href)
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}

export function Sidebar({ user, onNavigate }: { user: User; onNavigate?: () => void }) {
  const active = activeHref(usePathname());
  const { logout, loggingOut } = useLogout();

  return (
    <div className="flex h-full w-60 flex-col bg-navy text-white">
      <div className="flex h-14 items-center px-4">
        <Logo />
      </div>
      <nav aria-label="Main" className="flex-1 px-2.5 py-3">
        <ul className="space-y-0.5">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={href === active ? "page" : undefined}
                className="flex h-9 items-center gap-3 rounded-control px-2.5 font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-white aria-[current=page]:bg-primary aria-[current=page]:text-white"
              >
                <Icon className="size-4.5" strokeWidth={1.75} aria-hidden />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-t border-white/10 p-2.5">
        <div className="flex items-center gap-2.5 px-2.5 py-2">
          <Avatar name={user.name} size="md" />
          <div className="min-w-0">
            <p className="truncate font-medium">{user.name}</p>
            <p className="truncate text-xs text-slate-400">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          disabled={loggingOut}
          className="flex h-9 w-full items-center gap-3 rounded-control px-2.5 font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-white disabled:opacity-60"
        >
          <LogOut className="size-4.5" strokeWidth={1.75} aria-hidden />
          Logout
        </button>
      </div>
    </div>
  );
}
