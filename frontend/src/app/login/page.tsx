import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/ui/logo";
import { getCurrentUser } from "@/lib/backend";
import { LoginForm } from "./login-form";
import { ScheduleArt } from "./schedule-art";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <section className="hidden flex-col justify-between gap-12 overflow-hidden bg-navy p-10 text-white lg:flex">
        <Logo />
        <ScheduleArt />
        <div>
          <p className="max-w-sm text-balance text-[28px] leading-9 font-semibold tracking-tight">
            Organize your tasks, achieve more.
          </p>
          <p className="mt-3 text-base text-slate-300">
            Manage your team&apos;s workflow in one place.
          </p>
        </div>
      </section>
      <section className="flex flex-col justify-center px-6 py-12">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Welcome Back!</h1>
          <p className="mt-1.5 text-muted">Sign in to continue to your account.</p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
