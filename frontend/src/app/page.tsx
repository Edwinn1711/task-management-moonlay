import { MotionConfig } from "motion/react";
import type { Metadata } from "next";
import Link from "next/link";
import { Demo } from "@/components/landing/demo";
import { buttonClass } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { WeekTimeline } from "@/components/ui/week-timeline";
import { getCurrentUser } from "@/lib/backend";
import { todayIso } from "@/lib/dates";

export const metadata: Metadata = {
  title: { absolute: "TaskFlow: organize your tasks, achieve more" },
};

export default async function LandingPage() {
  // This page has to work even when the backend does not.
  const signedIn = (await getCurrentUser().catch(() => null)) !== null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-[1400px] p-3">
        <div className="rounded-dialog bg-coal px-5 pt-4 pb-7 text-white sm:px-8 lg:px-12 lg:pb-10">
          <header className="flex h-14 items-center justify-between">
            <Logo />
            {signedIn ? (
              <Link href="/dashboard" className={buttonClass("on-coal")}>
                Open dashboard
              </Link>
            ) : (
              <Link href="/login" className={buttonClass("on-coal")}>
                Sign In
              </Link>
            )}
          </header>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-7 transition duration-700 ease-out-quint lg:mt-14 lg:flex-nowrap starting:translate-y-4 starting:opacity-0">
            <h1 className="max-w-[15ch] text-[40px] leading-[1.08] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl lg:text-7xl">
              Organize your tasks, achieve more.
            </h1>
            <div className="max-w-sm">
              <p className="text-base leading-7 text-mist">
                One place for your team to see who does what, by when, and what is already done.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                {!signedIn && (
                  <Link href="/register" className={buttonClass("accent")}>
                    Create account
                  </Link>
                )}
                <a href="#try" className={buttonClass(signedIn ? "accent" : "on-coal")}>
                  Try the board
                </a>
              </div>
            </div>
          </div>
          <div className="mt-10 lg:mt-12">
            <WeekTimeline />
          </div>
        </div>

        <main className="space-y-10 px-1 py-14 sm:px-5 lg:px-9 lg:py-20">
          <Demo today={todayIso()} />
        </main>

        <section className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6 rounded-dialog bg-sun px-5 py-10 text-coal sm:px-8 lg:px-12 lg:py-14">
          <h2 className="max-w-[20ch] text-3xl leading-[1.15] font-extrabold tracking-tight text-balance sm:text-[40px]">
            Now do it with your own team&apos;s tasks.
          </h2>
          <div className="flex flex-wrap gap-3">
            {signedIn ? (
              <Link href="/dashboard" className={buttonClass()}>
                Open dashboard
              </Link>
            ) : (
              <>
                <Link href="/register" className={buttonClass()}>
                  Create account
                </Link>
                <Link href="/login" className={buttonClass("secondary")}>
                  Sign In
                </Link>
              </>
            )}
          </div>
        </section>
        <footer className="px-5 py-6 text-[13px] text-muted sm:px-8 lg:px-12">
          TaskFlow is built with Next.js, FastAPI and PostgreSQL.
        </footer>
      </div>
    </MotionConfig>
  );
}
