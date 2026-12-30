"use client";

import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormError, Input } from "@/components/ui/field";
import { api, ApiError, errorMessage } from "@/lib/api";

type Errors = { email?: string; password?: string; form?: string };

function validate(email: string, password: string): Errors {
  const errors: Errors = {};
  if (!email) errors.email = "Enter your email address.";
  else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "Enter an email like name@example.com.";
  if (!password) errors.password = "Enter your password.";
  return errors;
}

export function LoginForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));

    const invalid = validate(email, password);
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
        body: { email, password, remember_me: data.has("remember") },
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
    <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
      {errors.form && <FormError>{errors.form}</FormError>}
      <Field id="email" label="Email address" error={errors.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          autoFocus
          placeholder="name@example.com"
          error={errors.email}
        />
      </Field>
      <Field id="password" label="Password" error={errors.password}>
        <span className="relative block">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            maxLength={128}
            error={errors.password}
            className="pr-12"
          />
          <button
            type="button"
            onClick={() => setShowPassword((shown) => !shown)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-control text-muted hover:text-ink"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden />
            ) : (
              <Eye className="size-4" aria-hidden />
            )}
          </button>
        </span>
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
