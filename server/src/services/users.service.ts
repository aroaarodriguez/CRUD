import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../lib/httpError.js";

export function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export async function createUser(input: {
  email: string;
  password: string;
  name?: string;
}) {
  if (await findUserByEmail(input.email)) {
    throw new HttpError(409, "An account with this email already exists");
  }
  const passwordHash = await bcrypt.hash(input.password, 12);
  return prisma.user.create({
    data: { email: input.email, name: input.name || null, passwordHash },
    select: { id: true, email: true, name: true },
  });
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}
