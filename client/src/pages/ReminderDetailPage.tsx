import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ApiError } from "../api/http";
import { PriorityBadge } from "../components/Badges";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { ErrorState, Loading } from "../components/States";
import { useDeleteReminder, useReminder, useUpdateReminder } from "../hooks/useReminders";
import { formatDateTime, isOverdue } from "../lib/dates";

export function ReminderDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const query = useReminder(id);
  const updateMutation = useUpdateReminder();
  const deleteMutation = useDeleteReminder();
  const [confirming, setConfirming] = useState(false);

  if (query.isPending) return <Loading label="Loading reminder…" />;
  if (query.isError) {
    const notFound = query.error instanceof ApiError && query.error.status === 404;
    return (
      <>
        <ErrorState
          message={notFound ? "This reminder does not exist." : query.error.message}
          onRetry={notFound ? undefined : () => query.refetch()}
        />
        <p className="center">
          <Link to="/">Back to my reminders</Link>
        </p>
      </>
    );
  }

  const reminder = query.data;
  const done = reminder.status === "DONE";

  return (
    <>
      <p>
        <Link to="/">← All reminders</Link>
      </p>
      <article className="card detail">
        <div className="detail-head">
          <h1 className={done ? "struck" : ""}>{reminder.title}</h1>
          <span className={`status ${done ? "status-done" : ""}`}>
            {done ? "Done" : "Pending"}
          </span>
        </div>

        <p className={reminder.description ? "" : "muted"}>
          {reminder.description ?? "No notes."}
        </p>

        <dl className="facts">
          <dt>Priority</dt>
          <dd>
            <PriorityBadge priority={reminder.priority} />
          </dd>
          <dt>Due</dt>
          <dd className={isOverdue(reminder.dueAt, done) ? "overdue" : ""}>
            {reminder.dueAt ? formatDateTime(reminder.dueAt) : "No due date"}
          </dd>
          <dt>Created</dt>
          <dd>{formatDateTime(reminder.createdAt)}</dd>
          <dt>Last updated</dt>
          <dd>{formatDateTime(reminder.updatedAt)}</dd>
        </dl>

        <div className="actions">
          <button
            className="btn"
            disabled={updateMutation.isPending}
            onClick={() =>
              updateMutation.mutate({ id, input: { status: done ? "PENDING" : "DONE" } })
            }
          >
            {done ? "Mark as pending" : "Mark as done"}
          </button>
          <Link to={`/reminders/${id}/edit`} className="btn">
            Edit
          </Link>
          <button className="btn btn-danger" onClick={() => setConfirming(true)}>
            Delete
          </button>
        </div>
      </article>

      <ConfirmDialog
        open={confirming}
        title="Delete this reminder?"
        message={`"${reminder.title}" will be deleted permanently.`}
        confirmLabel="Delete"
        busy={deleteMutation.isPending}
        onConfirm={() =>
          deleteMutation.mutate(id, { onSuccess: () => navigate("/", { replace: true }) })
        }
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
