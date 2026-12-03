import { z } from "zod";

export const statusSchema = z.enum(["PENDING", "DONE"]);
export const prioritySchema = z.enum(["LOW", "MEDIUM", "HIGH"]);

const fields = {
  title: z
    .string({ required_error: "Title is required" })
    .trim()
    .min(1, "Title is required")
    .max(120, "Title must be at most 120 characters"),
  description: z
    .string()
    .trim()
    .max(1000, "Description must be at most 1000 characters")
    .transform((value) => (value === "" ? null : value))
    .nullish(),
  status: statusSchema,
  priority: prioritySchema,
  dueAt: z.coerce.date({ invalid_type_error: "Due date is not valid" }).nullish(),
};

// Zod strips unknown keys, so `userId`, `id`, `createdAt`... sent by a client are
// ignored (protection against mass assignment).
export const createReminderSchema = z.object({
  ...fields,
  status: fields.status.default("PENDING"),
  priority: fields.priority.default("MEDIUM"),
});

export const updateReminderSchema = z
  .object(fields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Send at least one field to update",
  });

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().max(100).optional(),
  status: statusSchema.optional(),
  priority: prioritySchema.optional(),
  sortBy: z.enum(["createdAt", "dueAt", "title", "priority"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export const idParamSchema = z.object({ id: z.string().min(1).max(50) });

export type CreateReminderInput = z.infer<typeof createReminderSchema>;
export type UpdateReminderInput = z.infer<typeof updateReminderSchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
