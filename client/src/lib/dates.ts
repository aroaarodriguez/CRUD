const dateTime = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));

/** ISO string -> value for <input type="datetime-local"> (local time). */
export function toInputValue(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** <input type="datetime-local"> value -> ISO string (or null when empty). */
export const fromInputValue = (value: string): string | null =>
  value ? new Date(value).toISOString() : null;

export const isOverdue = (iso: string | null, done: boolean) =>
  !done && iso !== null && new Date(iso).getTime() < Date.now();
