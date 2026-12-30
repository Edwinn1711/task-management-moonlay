"use client";

import { KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormError, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { api, ApiError, errorMessage } from "@/lib/api";
import { emailError } from "@/lib/validation";

// The account that the seed script creates. It is public, see the README.
const DEMO = { email: "john@example.com", password: "taskflow-demo" };

type Errors = { email?: string; password?: string; form?: string };

export function LoginForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  function fillDemo() {
    setEmail(DEMO.email);
    setPassword(DEMO.password);
    setErrors({});
    formRef.current?.querySelector<HTMLButtonElement>("[type=submit]")?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const invalid: Errors = {
      email: emailError(email.trim()),
      password: password ? undefined : "Enter your password.",
    };
    setErrors(invalid);
    const firstInvalid = invalid.email ? "email" : invalid.password ? "password" : null;
    if (firstInvalid) {
      form.querySelector<HTMLInputElement>(`#${firstInvalid}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await api("/auth/login", {
        method: "POST",
        body: {
          email: email.trim(),
          password,
          remember_me: new FormData(form).has("remember"),
        },
      });
      router.replace("/dashboard");
    } catch (error) {
      setSubmitting(false);
      const fields = error instanceof ApiError ? error.fields : {};
      setErrors(
        fields.email || fields.password
          ? { email: fields.email, password: fields.password }
          : { form: errorMessage(error) },
      );
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
      <button
        type="button"
        onClick={fillDemo}
        className="group flex w-full items-center gap-3 rounded-control bg-sun-soft p-3 text-left transition hover:bg-sun active:scale-[0.98]"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-sun transition-colors group-hover:bg-white">
          <KeyRound className="size-5" aria-hidden />
        </span>
        <span>
          <span className="block font-semibold">Use the demo account</span>
          <span className="block text-[13px]">Fills in the form for you</span>
        </span>
      </button>
      {errors.form && <FormError>{errors.form}</FormError>}
      <Field id="email" label="Email address" error={errors.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          placeholder="name@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />
      </Field>
      <Field id="password" label="Password" error={errors.password}>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />
      </Field>
      <label className="flex w-fit items-center gap-2.5 font-medium">
        <input type="checkbox" name="remember" className="size-4.5 accent-coal" />
        Remember me for 7 days
      </label>
      <Button type="submit" loading={submitting} className="w-full">
        {submitting ? "Signing in" : "Sign In"}
      </Button>
    </form>
  );
}
