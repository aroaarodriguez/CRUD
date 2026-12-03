import type { ExpressAuthConfig } from "@auth/express";
import Credentials from "@auth/express/providers/credentials";
import { signInSchema } from "../schemas/user.schema.js";
import { findUserByEmail, verifyPassword } from "../services/users.service.js";
import { env } from "./env.js";

/**
 * Auth.js configuration (shared by the /auth/* routes and the requireAuth middleware).
 * Credentials sign-in requires the JWT session strategy: the session lives in a
 * signed, httpOnly cookie and no Session table is needed.
 */
export const authConfig: ExpressAuthConfig = {
  basePath: "/auth",
  secret: env.AUTH_SECRET,
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 }, // 7 days
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const parsed = signInSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await findUserByEmail(parsed.data.email);
        if (!user) return null;

        const valid = await verifyPassword(parsed.data.password, user.passwordHash);
        if (!valid) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  callbacks: {
    // Put the user id in the JWT and expose it on the session object.
    jwt({ token, user }) {
      if (user?.id) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      if (session.user && typeof token.id === "string") session.user.id = token.id;
      return session;
    },
  },
};
