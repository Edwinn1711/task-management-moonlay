"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { ChatProvider } from "@/components/assistant/chat-provider";
import { ToastProvider } from "@/components/ui/toast";
import type { User } from "@/lib/types";
import { BottomNav } from "./bottom-nav";
import { Sidebar } from "./sidebar";
import { SummaryProvider } from "./summary-provider";
import { TopBar } from "./top-bar";

/** Navigation around every page after login. */
export function AppShell({ user, children }: { user: User; children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {/* --bottom-nav: the height other fixed elements have to stay above on phones */}
      <div className="[--bottom-nav:4.75rem] md:[--bottom-nav:0px]">
        <ToastProvider>
          <SummaryProvider>
            {/* Outside the pages, so the conversation survives a visit to another page */}
            <ChatProvider>
              <Sidebar user={user} />
              <div className="flex min-h-dvh flex-col pb-(--bottom-nav) md:pl-25 lg:pl-65">
                <TopBar user={user} />
                <main className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col px-4 pt-3 pb-8 sm:px-6 lg:px-8">
                  {children}
                </main>
              </div>
              <BottomNav />
            </ChatProvider>
          </SummaryProvider>
        </ToastProvider>
      </div>
    </MotionConfig>
  );
}
