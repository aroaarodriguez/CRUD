import type { RequestHandler } from "express";
import type { ZodTypeAny } from "zod";

type Target = "body" | "query" | "params";

/** Validates req[target] with a Zod schema and replaces it with the parsed value. */
export const validate =
  (schema: ZodTypeAny, target: Target = "body"): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) return next(result.error);
    (req as unknown as Record<Target, unknown>)[target] = result.data;
    next();
  };
