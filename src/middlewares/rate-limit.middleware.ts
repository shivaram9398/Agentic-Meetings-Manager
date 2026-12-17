import type { Request, Response, NextFunction } from "express";
import { rateLimit } from "express-rate-limit";

import { AppError } from "../utils/app-error";

const MINUTE_MS = 60 * 1000;

const rejectRequest = (
  _req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  next(new AppError("Too many attempts, please try again later", 429));
};

// Counts are kept in this process's memory. Running more than one instance
// needs a shared store (e.g. Redis), otherwise each instance counts separately.

// Only failed logins count, so normal users sharing an IP are not blocked
export const loginRateLimiter = rateLimit({
  windowMs: 15 * MINUTE_MS,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: rejectRequest,
});

// Every attempt counts: each sign-up costs a bcrypt hash and a database row
export const registerRateLimiter = rateLimit({
  windowMs: 60 * MINUTE_MS,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: rejectRequest,
});
