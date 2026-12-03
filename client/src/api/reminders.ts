import type { ListParams, Paginated, Reminder, ReminderInput } from "../types";
import { request } from "./http";

export const listReminders = (params: ListParams) =>
  request<Paginated<Reminder>>("/api/reminders", {
    query: { ...params },
  });

export const getReminder = (id: string) => request<Reminder>(`/api/reminders/${id}`);

export const createReminder = (input: ReminderInput) =>
  request<Reminder>("/api/reminders", { method: "POST", body: input });

export const updateReminder = (id: string, input: Partial<ReminderInput>) =>
  request<Reminder>(`/api/reminders/${id}`, { method: "PATCH", body: input });

export const deleteReminder = (id: string) =>
  request<void>(`/api/reminders/${id}`, { method: "DELETE" });
