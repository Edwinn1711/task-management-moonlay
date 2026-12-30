"use client";

import { Circle, CircleCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormError, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { api, ApiError, errorMessage } from "@/lib/api";
import { emailError } from "@/lib/validation";

const MIN_PASSWORD = 8;
const FIELDS = ["name", "email", "password"] as const;

type FieldName = (typeof FIELDS)[number];
type PerField<T> = Partial<Record<FieldName, T>>;

function validate(values: Record<FieldName, string>): PerField<string> {
  return {
    name: values.name.trim() ? undefined : "Enter your name.",
    email: emailError(values.email.trim()),
    password:
      values.password.length < MIN_PASSWORD
        ? `Use at least ${MIN_PASSWORD} characters.`
        : undefined,
  };
}

export function RegisterForm() {
  const router = useRouter();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  // A field is only judged once the user has left it, and from then on while typing.
  const [visited, setVisited] = useState<PerField<boolean>>({});
  const [rejected, setRejected] = useState<PerField<string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const invalid = validate(values);
  const longEnough = !invalid.password;

  function fieldProps(field: FieldName) {
    return {
      id: field,
      name: field,
      value: values[field],
      error: errorOf(field),
      onChange: (event: { target: { value: string } }) => {
        setValues({ ...values, [field]: event.target.value });
        setRejected({ ...rejected, [field]: undefined });
      },
      onBlur: () => {
        // Passing through an empty field is not a mistake yet.
        if (values[field]) setVisited((current) => ({ ...current, [field]: true }));
      },
    };
  }

  function errorOf(field: FieldName) {
    return rejected[field] ?? (visited[field] ? invalid[field] : undefined);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const focus = (field: FieldName) => form.querySelector<HTMLInputElement>(`#${field}`)?.focus();

    setFormError("");
    setVisited({ name: true, email: true, password: true });
    const firstInvalid = FIELDS.find((field) => invalid[field]);
    if (firstInvalid) return focus(firstInvalid);

    setSubmitting(true);
    try {
      await api("/auth/register", {
        method: "POST",
        body: { ...values, name: values.name.trim(), email: values.email.trim() },
      });
      router.replace("/dashboard");
    } catch (error) {
      setSubmitting(false);
      const fields: PerField<string> =
        error instanceof ApiError
          ? error.status === 409
            ? { email: `${error.message}.` }
            : error.fields
          : {};
      const firstRejected = FIELDS.find((field) => fields[field]);
      if (!firstRejected) return setFormError(errorMessage(error));
      setRejected(fields);
      focus(firstRejected);
    }
  }

  const HintIcon = longEnough ? CircleCheck : Circle;
  return (
    <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
      {formError && <FormError>{formError}</FormError>}
      <Field id="name" label="Full name" error={errorOf("name")}>
        <Input {...fieldProps("name")} autoComplete="name" maxLength={100} />
      </Field>
      <Field id="email" label="Email address" error={errorOf("email")}>
        <Input
          {...fieldProps("email")}
          type="email"
          autoComplete="username"
          placeholder="name@example.com"
        />
      </Field>
      <Field id="password" label="Password" error={errorOf("password")}>
        <PasswordInput
          {...fieldProps("password")}
          autoComplete="new-password"
          {...(errorOf("password") ? {} : { "aria-describedby": "password-hint" })}
        />
        {!errorOf("password") && (
          <p
            id="password-hint"
            className={`mt-1.5 flex items-center gap-1.5 transition-colors ${longEnough ? "text-done-ink" : "text-muted"}`}
          >
            <HintIcon className="size-4 shrink-0" aria-hidden />
            At least {MIN_PASSWORD} characters
          </p>
        )}
      </Field>
      <Button type="submit" loading={submitting} className="w-full">
        {submitting ? "Creating account" : "Create account"}
      </Button>
    </form>
  );
}
