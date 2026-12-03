import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import * as api from "../api/reminders";
import type { ListParams, ReminderInput } from "../types";

export const useReminders = (params: ListParams) =>
  useQuery({
    queryKey: ["reminders", "list", params],
    queryFn: () => api.listReminders(params),
    placeholderData: keepPreviousData, // keep the old page visible while the next one loads
  });

export const useReminder = (id: string) =>
  useQuery({ queryKey: ["reminders", "detail", id], queryFn: () => api.getReminder(id) });

function useInvalidate() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["reminders"] });
}

export function useCreateReminder() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: api.createReminder, onSuccess: invalidate });
}

export function useUpdateReminder() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ReminderInput> }) =>
      api.updateReminder(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteReminder() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: api.deleteReminder, onSuccess: invalidate });
}
