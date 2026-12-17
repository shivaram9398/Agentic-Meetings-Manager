import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";

import { AppError } from "../utils/app-error";

export const validateBody =
  (schema: ZodType) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      next(new AppError("Validation failed", 400, details));
      return;
    }

    req.body = result.data;

    next();
  };
