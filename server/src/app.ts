import { ExpressAuth } from "@auth/express";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { authConfig } from "./config/auth.js";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { remindersRouter } from "./routes/reminders.routes.js";
import { usersRouter } from "./routes/users.routes.js";

export const app = express();

// Needed to detect HTTPS correctly when running behind a proxy (Render, Railway...).
app.set("trust proxy", true);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));

// Auth.js routes: /auth/csrf, /auth/session, /auth/callback/credentials, /auth/signout...
// ExpressAuth parses its own request bodies, so it is mounted before express.json().
app.use("/auth/*", ExpressAuth(authConfig));

app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api", usersRouter);
app.use("/api/reminders", remindersRouter);

app.use(notFoundHandler);
app.use(errorHandler);
