export type Status = "PENDING" | "DONE";
export type Priority = "LOW" | "MEDIUM" | "HIGH";

export interface Reminder {
  id: string;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  dueAt: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type SortBy = "createdAt" | "dueAt" | "title" | "priority";

export interface ListParams {
  page: number;
  pageSize: number;
  search: string;
  status: Status | "";
  sortBy: SortBy;
  order: "asc" | "desc";
}

/** Body sent to the API when creating / updating a reminder. */
export interface ReminderInput {
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  dueAt: string | null;
}

export interface SessionUser {
  id: string;
  email: string;
  name?: string | null;
}
