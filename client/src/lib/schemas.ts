import { z } from "zod";

// Client-side validation (the server validates again with its own Zod schemas).
export const reminderFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(120, "Title must be at most 120 characters"),
  description: z.string().trim().max(1000, "Description must be at most 1000 characters"),
  status: z.enum(["PENDING", "DONE"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  dueAt: z
    .string()
    .refine(
      (v) => v === "" || !Number.isNaN(new Date(v).getTime()),
      "Due date is not valid",
    ),
});

export type ReminderFormValues = z.infer<typeof reminderFormSchema>;

export const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z.string().trim().max(80, "Name must be at most 80 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be at most 72 characters"),
});

export type FieldErrors = Record<string, string | undefined>;

/** Turns a Zod error into { field: firstMessage }. */
export function fieldErrorsFrom(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}
