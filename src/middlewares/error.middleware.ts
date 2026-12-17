import type { Request, Response, NextFunction } from "express";

import { logger } from "../config/logger";
import { AppError } from "../utils/app-error";

// A JSON parse error can quote the request body, so it must not be logged as is
const normalizeError = (error: Error): Error =>
  "type" in error && error.type === "entity.parse.failed"
    ? new AppError("Request body is not valid JSON", 400)
    : error;

export const errorMiddleware = (
  rawError: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const error = normalizeError(rawError);
  const requestId = res.getHeader("x-request-id");

  const statusCode = error instanceof AppError ? error.statusCode : 500;

  const message =
    error instanceof AppError ? error.message : "Internal server error";

  const details = error instanceof AppError ? error.details : undefined;

  logger.error(
    {
      error,
      requestId,
      method: req.method,
      url: req.originalUrl,
      statusCode,
    },
    "Request failed",
  );

  res.status(statusCode).json({
    message,
    ...(details && { details }),
    requestId,
  });
};
