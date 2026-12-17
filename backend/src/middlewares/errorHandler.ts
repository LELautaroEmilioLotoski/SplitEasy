import { NextFunction, Request, Response } from "express";
import { NotFoundError, normalizeError } from "../errors";

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError("Ruta no encontrada"));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  const appError = normalizeError(err);

  if (appError.statusCode >= 500) {
    console.error(err);
  }

  res.status(appError.statusCode).json(appError.toJSON());
}