import { Link, useNavigate, useParams } from "react-router-dom";
import { ApiError } from "../api/http";
import { emptyReminder, ReminderForm } from "../components/ReminderForm";
import { ErrorState, Loading } from "../components/States";
import { useCreateReminder, useReminder, useUpdateReminder } from "../hooks/useReminders";
import { toInputValue } from "../lib/dates";

export function ReminderFormPage({ mode }: { mode: "create" | "edit" }) {
  return mode === "create" ? <CreateReminder /> : <EditReminder />;
}

function CreateReminder() {
  const navigate = useNavigate();
  const mutation = useCreateReminder();
  const error = mutation.error;

  return (
    <>
      <h1>New reminder</h1>
      <ReminderForm
        initialValues={emptyReminder}
        submitLabel="Create reminder"
        submitting={mutation.isPending}
        serverError={error?.message}
        serverFieldErrors={error instanceof ApiError ? error.details : undefined}
        cancelTo="/"
        onSubmit={(input) =>
          mutation.mutate(input, {
            onSuccess: (created) => navigate(`/reminders/${created.id}`),
          })
        }
      />
    </>
  );
}

function EditReminder() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const query = useReminder(id);
  const mutation = useUpdateReminder();

  if (query.isPending) return <Loading label="Loading reminder…" />;
  if (query.isError) {
    return (
      <>
        <ErrorState
          message={
            query.error instanceof ApiError && query.error.status === 404
              ? "This reminder does not exist."
              : query.error.message
          }
        />
        <p className="center">
          <Link to="/">Back to my reminders</Link>
        </p>
      </>
    );
  }

  const reminder = query.data;
  const error = mutation.error;

  return (
    <>
      <h1>Edit reminder</h1>
      <ReminderForm
        key={reminder.id}
        initialValues={{
          title: reminder.title,
          description: reminder.description ?? "",
          status: reminder.status,
          priority: reminder.priority,
          dueAt: toInputValue(reminder.dueAt),
        }}
        submitLabel="Save changes"
        submitting={mutation.isPending}
        serverError={error?.message}
        serverFieldErrors={error instanceof ApiError ? error.details : undefined}
        cancelTo={`/reminders/${id}`}
        onSubmit={(input) =>
          mutation.mutate(
            { id, input },
            { onSuccess: () => navigate(`/reminders/${id}`) },
          )
        }
      />
    </>
  );
}
