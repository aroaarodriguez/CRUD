import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { PriorityBadge } from "../components/Badges";
import { Pagination } from "../components/Pagination";
import { EmptyState, ErrorState, Loading } from "../components/States";
import { useDebounce } from "../hooks/useDebounce";
import {
  useDeleteReminder,
  useReminders,
  useUpdateReminder,
} from "../hooks/useReminders";
import { formatDateTime, isOverdue } from "../lib/dates";
import type { ListParams, Reminder, SortBy, Status } from "../types";

const PAGE_SIZE = 8;

const sortOptions: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "dueAt:asc", label: "Due soonest" },
  { value: "dueAt:desc", label: "Due latest" },
  { value: "priority:desc", label: "Highest priority" },
  { value: "priority:asc", label: "Lowest priority" },
  { value: "title:asc", label: "Title A–Z" },
  { value: "title:desc", label: "Title Z–A" },
];

const statusTabs: { value: Status | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "DONE", label: "Done" },
];

export function ReminderListPage() {
  // The list state (search, filter, sort, page) lives in the URL, so it survives
  // reloads and the browser back button.
  const [searchParams, setSearchParams] = useSearchParams();
  const sortValue = sortOptions.some(
    (o) => o.value === `${searchParams.get("sortBy")}:${searchParams.get("order")}`,
  )
    ? `${searchParams.get("sortBy")}:${searchParams.get("order")}`
    : "createdAt:desc";
  const [sortBy, order] = sortValue.split(":") as [SortBy, "asc" | "desc"];
  const statusParam = searchParams.get("status");

  const params: ListParams = {
    page: Math.max(1, Number(searchParams.get("page")) || 1),
    pageSize: PAGE_SIZE,
    search: searchParams.get("q") ?? "",
    status: statusParam === "PENDING" || statusParam === "DONE" ? statusParam : "",
    sortBy,
    order,
  };

  const [searchText, setSearchText] = useState(params.search);
  const debouncedSearch = useDebounce(searchText);
  const [toDelete, setToDelete] = useState<Reminder | null>(null);

  const query = useReminders(params);
  const updateMutation = useUpdateReminder();
  const deleteMutation = useDeleteReminder();

  function update(changes: Record<string, string | undefined>, keepPage = false) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      if (!keepPage) next.delete("page");
      return next;
    });
  }

  // Apply the debounced search text to the URL.
  useEffect(() => {
    setSearchParams(
      (previous) => {
        if ((previous.get("q") ?? "") === debouncedSearch) return previous;
        const next = new URLSearchParams(previous);
        if (debouncedSearch) next.set("q", debouncedSearch);
        else next.delete("q");
        next.delete("page");
        return next;
      },
      { replace: true },
    );
  }, [debouncedSearch, setSearchParams]);

  function confirmDelete() {
    if (!toDelete) return;
    deleteMutation.mutate(toDelete.id, { onSettled: () => setToDelete(null) });
  }

  const data = query.data;
  const hasFilters = params.search !== "" || params.status !== "";

  return (
    <>
      <div className="page-head">
        <h1>My reminders</h1>
        <Link to="/reminders/new" className="btn btn-primary">
          New reminder
        </Link>
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search reminders"
          aria-label="Search reminders"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <select
          aria-label="Sort reminders"
          value={sortValue}
          onChange={(e) => {
            const [by, dir] = e.target.value.split(":");
            update({ sortBy: by, order: dir });
          }}
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="tabs" role="group" aria-label="Filter by status">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            className={`tab ${params.status === tab.value ? "tab-active" : ""}`}
            aria-pressed={params.status === tab.value}
            onClick={() => update({ status: tab.value })}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {query.isPending ? (
        <Loading label="Loading reminders…" />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : data && data.items.length === 0 ? (
        hasFilters ? (
          <EmptyState title="No reminders match your search">
            <button
              className="btn"
              onClick={() => {
                setSearchText("");
                update({ q: undefined, status: undefined });
              }}
            >
              Clear filters
            </button>
          </EmptyState>
        ) : (
          <EmptyState title="Nothing to remember yet">
            <p className="muted">Add your first reminder to get started.</p>
            <Link to="/reminders/new" className="btn btn-primary">
              New reminder
            </Link>
          </EmptyState>
        )
      ) : (
        data && (
          <>
            <ul className={`list ${query.isPlaceholderData ? "list-stale" : ""}`}>
              {data.items.map((reminder) => {
                const done = reminder.status === "DONE";
                return (
                  <li key={reminder.id} className={`item ${done ? "item-done" : ""}`}>
                    <button
                      className="check"
                      role="checkbox"
                      aria-checked={done}
                      aria-label={
                        done
                          ? `Mark "${reminder.title}" as pending`
                          : `Mark "${reminder.title}" as done`
                      }
                      onClick={() =>
                        updateMutation.mutate({
                          id: reminder.id,
                          input: { status: done ? "PENDING" : "DONE" },
                        })
                      }
                    />
                    <div className="item-body">
                      <Link to={`/reminders/${reminder.id}`} className="item-title">
                        {reminder.title}
                      </Link>
                      <div className="item-meta">
                        <PriorityBadge priority={reminder.priority} />
                        {reminder.dueAt && (
                          <span
                            className={
                              isOverdue(reminder.dueAt, done) ? "overdue" : "muted"
                            }
                          >
                            {isOverdue(reminder.dueAt, done) ? "Overdue · " : ""}
                            {formatDateTime(reminder.dueAt)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="item-actions">
                      <Link
                        to={`/reminders/${reminder.id}/edit`}
                        className="btn btn-quiet"
                      >
                        Edit
                      </Link>
                      <button
                        className="btn btn-quiet btn-danger-text"
                        onClick={() => setToDelete(reminder)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              total={data.total}
              onChange={(page) =>
                update({ page: page > 1 ? String(page) : undefined }, true)
              }
            />
          </>
        )
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this reminder?"
        message={toDelete ? `"${toDelete.title}" will be deleted permanently.` : ""}
        confirmLabel="Delete"
        busy={deleteMutation.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
