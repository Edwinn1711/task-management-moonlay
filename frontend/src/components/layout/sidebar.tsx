"use client";

import { LogOut } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "@/components/ui/logo";
import { ProgressRing } from "@/components/ui/progress-ring";
import type { User } from "@/lib/types";
import { activeHref, ADD_TASK, ASSISTANT, DASHBOARD, TASKS } from "./nav-links";
import { useSummary } from "./summary-provider";
import { useLogout } from "./use-logout";

function TeamProgress() {
  const { data } = useSummary();
  if (!data || data.total === 0) return null;
  const open = data.total - data.done;
  return (
    <Link
      href="/dashboard"
      className="flex items-center gap-3 rounded-panel bg-white/8 p-2.5 transition-colors hover:bg-white/14 max-lg:justify-center"
    >
      <ProgressRing done={data.done} total={data.total} size={44} strokeWidth={6} />
      <span className="min-w-0 max-lg:sr-only">
        <span className="block font-semibold tabular-nums">
          {data.done} of {data.total} done
        </span>
        <span className="block text-[13px] text-mist">
          {open === 0 ? "Everything is finished" : `${open} still open`}
        </span>
      </span>
    </Link>
  );
}

/** Navigation on tablets, as a narrow rail, and on laptops. Phones have BottomNav. */
export function Sidebar({ user }: { user: User }) {
  const active = activeHref(usePathname());
  const { logout, loggingOut } = useLogout();

  return (
    <aside className="fixed inset-y-3 left-3 z-20 hidden w-22 flex-col gap-3 overflow-y-auto rounded-dialog bg-coal p-3 text-white md:flex lg:w-62">
      <Link
        href="/dashboard"
        className="flex items-center rounded-control py-2 max-lg:justify-center lg:px-2"
      >
        <Logo compact />
      </Link>

      <nav aria-label="Main" className="flex-1 py-2">
        <ul className="space-y-1">
          {[DASHBOARD, TASKS, ADD_TASK, ASSISTANT].map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={href === active ? "page" : undefined}
                className="group relative flex items-center rounded-control font-medium text-mist transition-colors hover:text-white aria-[current=page]:font-semibold aria-[current=page]:text-coal max-lg:flex-col max-lg:gap-1 max-lg:px-1 max-lg:py-2.5 max-lg:text-center max-lg:text-[11px] max-lg:leading-4 lg:h-12 lg:gap-3 lg:px-3.5"
              >
                {href === active && (
                  <motion.span
                    layoutId="sidebar-active"
                    transition={{ type: "spring", duration: 0.5, bounce: 0.2 }}
                    className="absolute inset-0 rounded-control bg-sun"
                  />
                )}
                <Icon
                  className="relative size-5 shrink-0 transition-transform duration-300 ease-out-quint group-hover:scale-115"
                  strokeWidth={2}
                  aria-hidden
                />
                <span className="relative">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <TeamProgress />

      <div className="flex items-center gap-2.5 border-t border-white/12 pt-3 max-lg:justify-center lg:pl-1">
        <span className="max-lg:hidden">
          <Avatar name={user.name} size="md" />
        </span>
        <div className="min-w-0 flex-1 max-lg:hidden">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-xs text-mist">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          disabled={loggingOut}
          aria-label="Logout"
          title="Logout"
          className="flex size-10 shrink-0 items-center justify-center rounded-control text-mist transition-colors hover:bg-white/10 hover:text-white disabled:opacity-60"
        >
          <LogOut className="size-5" aria-hidden />
        </button>
      </div>
    </aside>
  );
}
