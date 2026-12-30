import { MotionConfig } from "motion/react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/ui/logo";
import { WeekTimeline } from "@/components/ui/week-timeline";
import { getCurrentUser } from "@/lib/backend";

/** Frame around signing in and registering, for people who are not signed in yet. */
export default async function AuthLayout({ children }: LayoutProps<"/">) {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <MotionConfig reducedMotion="user">
      <main className="grid min-h-dvh max-lg:grid-rows-[auto_1fr] max-lg:bg-coal lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:bg-white lg:p-3">
        <section className="flex flex-col justify-between gap-6 bg-coal px-6 pt-6 pb-8 text-white lg:gap-10 lg:rounded-dialog lg:p-10">
          <Link href="/" className="w-fit rounded-control">
            <Logo />
          </Link>
          <div className="max-lg:hidden">
            <WeekTimeline />
          </div>
          <div>
            <p className="max-w-md text-2xl leading-8 font-extrabold tracking-tight text-balance lg:text-[40px] lg:leading-[1.15]">
              Organize your tasks, achieve more.
            </p>
            <p className="mt-2 text-mist lg:mt-3 lg:text-base">
              Manage your team&apos;s workflow in one place.
            </p>
          </div>
        </section>
        <section className="flex flex-col bg-white px-6 py-9 max-lg:rounded-t-dialog lg:justify-center lg:py-12">
          {children}
        </section>
      </main>
    </MotionConfig>
  );
}
