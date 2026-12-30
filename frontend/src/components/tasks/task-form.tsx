"use client";

import { useState, type FormEvent } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, FormError, Input, Select, Textarea } from "@/components/ui/field";
import { ApiError, errorMessage } from "@/lib/api";
import type { TaskInput, TaskStatus, User } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { StatusDot, StatusOptions } from "./status";

type Errors = Partial<Record<keyof TaskInput, string>>;

const EMPTY_TASK: TaskInput = {
  title: "",
  description: "",
  status: "todo",
  deadline: "",
  assignee_id: "",
};

function validate(values: TaskInput): Errors {
  const errors: Errors = {};
  if (!values.title.trim()) errors.title = "Enter a task title.";
  if (!values.deadline) errors.deadline = "Choose a valid date.";
  if (!values.assignee_id) errors.assignee_id = "Choose who is responsible for this task.";
  return errors;
}

type Props = {
  initialValues?: TaskInput;
  submitLabel: string;
  onSubmit: (values: TaskInput) => Promise<void>;
  onCancel: () => void;
};

/** Used for both creating and editing a task. */
export function TaskForm({
  initialValues = EMPTY_TASK,
  submitLabel,
  onSubmit,
  onCancel,
}: Props) {
  const users = useApi<User[]>("/users");
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const assignee = users.data?.find((user) => user.id === values.assignee_id);

  function update<K extends keyof TaskInput>(field: K, value: TaskInput[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const showErrors = (next: Errors) => {
      setErrors(next);
      const first = Object.keys(EMPTY_TASK).find((field) => next[field as keyof TaskInput]);
      if (first) form.querySelector<HTMLElement>(`#${first}`)?.focus();
    };

    setFormError(undefined);
    const invalid = validate(values);
    if (Object.keys(invalid).length > 0) return showErrors(invalid);

    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      setSubmitting(false);
      const fields: Errors = error instanceof ApiError ? error.fields : {};
      if (Object.keys(fields).length > 0) showErrors(fields);
      else setFormError(errorMessage(error));
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="max-w-2xl rounded-panel border border-line bg-white"
    >
      <div className="space-y-5 p-5 sm:p-6">
        {formError && <FormError>{formError}</FormError>}
        <Field id="title" label="Task title" error={errors.title}>
          <Input
            id="title"
            value={values.title}
            onChange={(event) => update("title", event.target.value)}
            maxLength={200}
            required
            autoFocus
            error={errors.title}
          />
        </Field>
        <Field id="description" label="Description" optional error={errors.description}>
          <Textarea
            id="description"
            value={values.description}
            onChange={(event) => update("description", event.target.value)}
            maxLength={5000}
            error={errors.description}
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="status" label="Status" error={errors.status}>
            <Select
              id="status"
              value={values.status}
              onChange={(event) => update("status", event.target.value as TaskStatus)}
              error={errors.status}
              leading={
                <span className="flex w-6 justify-center">
                  <StatusDot status={values.status} />
                </span>
              }
            >
              <StatusOptions />
            </Select>
          </Field>
          <Field id="deadline" label="Deadline" error={errors.deadline}>
            <Input
              id="deadline"
              type="date"
              value={values.deadline}
              onChange={(event) => update("deadline", event.target.value)}
              min="2000-01-01"
              max="9999-12-31"
              required
              error={errors.deadline}
            />
          </Field>
        </div>
        <Field
          id="assignee_id"
          label="Assignee"
          error={errors.assignee_id ?? (users.error ? "The user list did not load." : undefined)}
        >
          <div className="flex gap-2">
            <Select
              id="assignee_id"
              value={values.assignee_id}
              onChange={(event) => update("assignee_id", event.target.value)}
              disabled={!users.data}
              required
              error={errors.assignee_id}
              leading={assignee && <Avatar name={assignee.name} />}
              className="flex-1"
            >
              <option value="" disabled>
                {users.loading ? "Loading users" : "Select an assignee"}
              </option>
              {users.data?.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </Select>
            {users.error !== undefined && (
              <Button variant="secondary" onClick={users.reload}>
                Reload
              </Button>
            )}
          </div>
        </Field>
      </div>
      <div className="flex justify-end gap-2 border-t border-line px-5 py-4 sm:px-6">
        <Button variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
