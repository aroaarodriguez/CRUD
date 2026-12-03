import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { fromInputValue } from "../lib/dates";
import { fieldErrorsFrom, reminderFormSchema } from "../lib/schemas";
import type { FieldErrors, ReminderFormValues } from "../lib/schemas";
import type { ReminderInput } from "../types";

interface Props {
  initialValues: ReminderFormValues;
  submitLabel: string;
  submitting: boolean;
  serverError?: string;
  serverFieldErrors?: Record<string, string[]>;
  cancelTo: string;
  onSubmit: (input: ReminderInput) => void;
}

export const emptyReminder: ReminderFormValues = {
  title: "",
  description: "",
  status: "PENDING",
  priority: "MEDIUM",
  dueAt: "",
};

export function ReminderForm({
  initialValues,
  submitLabel,
  submitting,
  serverError,
  serverFieldErrors,
  cancelTo,
  onSubmit,
}: Props) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});

  const set = <K extends keyof ReminderFormValues>(
    key: K,
    value: ReminderFormValues[K],
  ) => setValues((current) => ({ ...current, [key]: value }));

  // Client-side errors first, then whatever the server reported for the same field.
  const errorFor = (field: string) => errors[field] ?? serverFieldErrors?.[field]?.[0];

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = reminderFormSchema.safeParse(values);
    if (!result.success) {
      setErrors(fieldErrorsFrom(result.error));
      return;
    }
    setErrors({});
    const data = result.data;
    onSubmit({
      title: data.title,
      description: data.description === "" ? null : data.description,
      status: data.status,
      priority: data.priority,
      dueAt: fromInputValue(data.dueAt),
    });
  }

  return (
    <form className="form card" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <p className="alert" role="alert">
          {serverError}
        </p>
      )}

      <div className="field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          value={values.title}
          maxLength={120}
          onChange={(e) => set("title", e.target.value)}
          aria-invalid={!!errorFor("title")}
          aria-describedby="title-error"
          autoFocus
        />
        <p id="title-error" className="field-error">
          {errorFor("title")}
        </p>
      </div>

      <div className="field">
        <label htmlFor="description">Notes (optional)</label>
        <textarea
          id="description"
          rows={4}
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
          aria-invalid={!!errorFor("description")}
          aria-describedby="description-error"
        />
        <p id="description-error" className="field-error">
          {errorFor("description")}
        </p>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="priority">Priority</label>
          <select
            id="priority"
            value={values.priority}
            onChange={(e) =>
              set("priority", e.target.value as ReminderFormValues["priority"])
            }
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select
            id="status"
            value={values.status}
            onChange={(e) =>
              set("status", e.target.value as ReminderFormValues["status"])
            }
          >
            <option value="PENDING">Pending</option>
            <option value="DONE">Done</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="dueAt">Due date (optional)</label>
        <input
          id="dueAt"
          type="datetime-local"
          value={values.dueAt}
          onChange={(e) => set("dueAt", e.target.value)}
          aria-describedby="dueAt-error"
        />
        <p id="dueAt-error" className="field-error">
          {errorFor("dueAt")}
        </p>
      </div>

      <div className="actions">
        <Link to={cancelTo} className="btn">
          Cancel
        </Link>
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
