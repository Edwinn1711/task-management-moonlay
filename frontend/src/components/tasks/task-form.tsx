"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FormError, Input, Textarea } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/message";
import { ApiError, errorMessage } from "@/lib/api";
import { isOverdue } from "@/lib/dates";
import { STATUS_LABELS, type TaskInput, type User } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { AssigneePicker } from "./assignee-picker";
import { DeadlinePicker } from "./deadline-picker";
import { StatusDot, StatusSteps } from "./status";
import { COLUMN_COLOR, TaskCard } from "./task-card";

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
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <form onSubmit={handleSubmit} noValidate className="panel min-w-0">
        <div className="space-y-6 p-5 sm:p-7">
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
          <FieldGroup id="status" label="Status" error={errors.status}>
            <StatusSteps status={values.status} onChange={(status) => update("status", status)} />
          </FieldGroup>
          <Field id="deadline" label="Deadline" error={errors.deadline}>
            <DeadlinePicker
              id="deadline"
              value={values.deadline}
              onChange={(deadline) => update("deadline", deadline)}
              error={errors.deadline}
            />
          </Field>
          <FieldGroup id="assignee_id" label="Assignee" error={errors.assignee_id}>
            {users.data ? (
              <AssigneePicker
                users={users.data}
                value={values.assignee_id}
                onChange={(id) => update("assignee_id", id)}
                invalid={!!errors.assignee_id}
              />
            ) : users.error ? (
              <div className="flex flex-wrap items-center gap-3 text-danger-ink">
                The list of people didn&apos;t load.
                <Button variant="secondary" onClick={users.reload}>
                  Reload
                </Button>
              </div>
            ) : (
              <Skeleton className="h-12" />
            )}
          </FieldGroup>
        </div>
        <div className="flex justify-end gap-2 border-t border-line px-5 py-4 max-sm:*:flex-1 sm:px-7">
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {submitLabel}
          </Button>
        </div>
      </form>

      <aside aria-label="Preview" className="sticky top-21 max-lg:hidden">
        <div
          className={`rounded-panel p-3 transition-colors duration-500 ${COLUMN_COLOR[values.status]}`}
        >
          <p className="flex items-center gap-2 px-1 pt-1 pb-3 font-bold">
            <StatusDot status={values.status} />
            {STATUS_LABELS[values.status]}
          </p>
          <TaskCard
            task={{
              title: values.title.trim() || "Task title",
              status: values.status,
              deadline: values.deadline,
              is_overdue: isOverdue(values),
              assignee: assignee ?? null,
            }}
          />
        </div>
        <p className="mt-3 px-1 text-[13px] text-muted">This is how the task looks on the board.</p>
      </aside>
    </div>
  );
}
