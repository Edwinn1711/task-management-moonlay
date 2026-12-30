"use client";

import { Menu, X } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { ChatProvider } from "@/components/assistant/chat-provider";
import { ToastProvider } from "@/components/ui/toast";
import type { User } from "@/lib/types";
import { Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";

/** Navigation around every page after login. */
export function AppShell({ user, children }: { user: User; children: ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const closeDrawer = () => drawer.current?.close();

  return (
    <ToastProvider>
      <aside className="fixed inset-y-0 left-0 z-20 hidden lg:block">
        <Sidebar user={user} />
      </aside>

      {/* Small screens: the same sidebar in a drawer */}
      <dialog
        ref={drawer}
        aria-label="Menu"
        onClick={(event) => event.target === event.currentTarget && closeDrawer()}
        className="m-0 h-dvh max-h-none lg:hidden"
      >
        <Sidebar user={user} onNavigate={closeDrawer} />
        <button
          type="button"
          onClick={closeDrawer}
          aria-label="Close menu"
          className="absolute top-2.5 right-2.5 flex size-9 items-center justify-center rounded-control text-slate-300 hover:text-white focus-visible:outline-white"
        >
          <X className="size-5" aria-hidden />
        </button>
      </dialog>

      <div className="flex min-h-dvh flex-col lg:pl-60">
        <TopBar
          user={user}
          menuButton={
            <button
              type="button"
              onClick={() => drawer.current?.showModal()}
              aria-label="Open menu"
              className="-ml-2 flex size-9 items-center justify-center rounded-control hover:bg-canvas lg:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </button>
          }
        />
        <main className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
          {/* Outside the page, so the conversation survives a visit to another page */}
          <ChatProvider>{children}</ChatProvider>
        </main>
      </div>
    </ToastProvider>
  );
}
