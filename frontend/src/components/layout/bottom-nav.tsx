"use client";

import { CircleUserRound, Plus, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { activeHref, ADD_TASK, ASSISTANT, DASHBOARD, TASKS } from "./nav-links";

const ITEM =
  "flex h-full w-full flex-col items-center justify-center gap-0.5 rounded-control text-[11px] font-semibold text-muted transition-transform active:scale-95 aria-[current=page]:text-ink";

type Item = { href: string; label: string; icon: LucideIcon };

function NavItem({ href, label, icon: Icon, active }: Item & { active: boolean }) {
  return (
    <li>
      <Link href={href} aria-current={active ? "page" : undefined} className={ITEM}>
        <span className="relative flex h-8 w-14 items-center justify-center">
          {active && (
            <motion.span
              layoutId="bottom-nav-active"
              transition={{ type: "spring", duration: 0.5, bounce: 0.2 }}
              className="absolute inset-0 rounded-full bg-sun"
            />
          )}
          <Icon className="relative size-5" aria-hidden />
        </span>
        {label}
      </Link>
    </li>
  );
}

/** Navigation on phones, within reach of the thumb. */
export function BottomNav() {
  const active = activeHref(usePathname());
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 h-(--bottom-nav) rounded-t-dialog bg-white px-2 shadow-[0_-8px_28px_-12px_rgb(29_33_35/0.25)] md:hidden"
    >
      <ul className="grid h-full grid-cols-5">
        <NavItem {...DASHBOARD} active={active === DASHBOARD.href} />
        <NavItem {...TASKS} active={active === TASKS.href} />
        <li className="flex justify-center">
          <Link
            href={ADD_TASK.href}
            aria-label={ADD_TASK.label}
            aria-current={active === ADD_TASK.href ? "page" : undefined}
            className="-mt-6 flex size-15 items-center justify-center rounded-full bg-coal text-white ring-6 ring-canvas transition active:scale-90 aria-[current=page]:bg-sun aria-[current=page]:text-coal"
          >
            <Plus className="size-7" aria-hidden />
          </Link>
        </li>
        <NavItem {...ASSISTANT} label="Assistant" active={active === ASSISTANT.href} />
        <li>
          <button type="button" popoverTarget="user-menu" className={ITEM}>
            <span className="flex h-8 items-center">
              <CircleUserRound className="size-5" aria-hidden />
            </span>
            Account
          </button>
        </li>
      </ul>
    </nav>
  );
}
