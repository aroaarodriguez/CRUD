import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../lib/httpError.js";
import type {
  CreateReminderInput,
  ListQuery,
  UpdateReminderInput,
} from "../schemas/reminder.schema.js";

// Every query below is scoped by `userId`, so a user can never reach someone
// else's data. Records that belong to other users simply look like "not found".

export async function listReminders(userId: string, query: ListQuery) {
  const { page, pageSize, search, status, priority, sortBy, order } = query;

  const where: Prisma.ReminderWhereInput = {
    userId,
    ...(status && { status }),
    ...(priority && { priority }),
    ...(search && {
      OR: [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ],
    }),
  };

  const primarySort: Prisma.ReminderOrderByWithRelationInput =
    sortBy === "dueAt" ? { dueAt: { sort: order, nulls: "last" } } : { [sortBy]: order };

  const [items, total] = await prisma.$transaction([
    prisma.reminder.findMany({
      where,
      orderBy: [primarySort, { id: "asc" }], // id keeps pagination stable
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.reminder.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getReminder(userId: string, id: string) {
  const reminder = await prisma.reminder.findFirst({ where: { id, userId } });
  if (!reminder) throw new HttpError(404, "Reminder not found");
  return reminder;
}

export function createReminder(userId: string, input: CreateReminderInput) {
  return prisma.reminder.create({ data: { ...input, userId } });
}

export async function updateReminder(
  userId: string,
  id: string,
  input: UpdateReminderInput,
) {
  await getReminder(userId, id); // 404 if it does not exist or is not yours
  return prisma.reminder.update({ where: { id }, data: input });
}

export async function deleteReminder(userId: string, id: string) {
  await getReminder(userId, id);
  await prisma.reminder.delete({ where: { id } });
}
