import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import { ValidationError } from "../errors";

export const validateBody =
  (schema: ZodType) => (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(ValidationError.fromZod(result.error));
      return;
    }
    req.body = result.data;
    next();
  };

  export const validateParams =
  (schema: ZodType) => (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      next(result.error);
      return;
    }
    next();
  };