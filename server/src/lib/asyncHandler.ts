import type { NextFunction, Request, RequestHandler, Response } from "express";

/** Forwards rejected promises to Express' error handler (Express 4 does not do it). */
export const asyncHandler =
  (
    fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
  ): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };
