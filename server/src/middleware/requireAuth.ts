import { getSession } from "@auth/express";
import { authConfig } from "../config/auth.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import { HttpError } from "../lib/httpError.js";

/** Rejects the request with 401 unless there is a valid Auth.js session. */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const session = await getSession(req, authConfig);
  const userId = session?.user?.id;
  if (!userId) throw new HttpError(401, "Authentication required");
  req.userId = userId;
  next();
});
