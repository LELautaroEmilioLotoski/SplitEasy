import { QueryFailedError } from "typeorm";
import { ZodError } from "zod";
import { AppError } from "./apperror";
import {
  BadRequestError,
  ConflictError,
  InternalServerError,
  InvalidJsonError,
  PayloadTooLargeError,
  ServiceUnavailableError,
  UnprocessableEntityError,
  ValidationError,
} from "./http.errors";

const CONNECTION_CODES = new Set([
  "57P01",
  "57P02",
  "57P03",
  "53300",
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "ENOTFOUND",
]);

export function readCode(err: unknown): string | undefined {
  if (err instanceof QueryFailedError) {
    const driverError = err.driverError as { code?: unknown } | undefined;
    return typeof driverError?.code === "string" ? driverError.code : undefined;
  }
  if (typeof err === "object" && err !== null && "code" in err && typeof err.code === "string") {
    return err.code;
  }
  return undefined;
}

function fromDatabaseCode(code: string): AppError | undefined {
  if (CONNECTION_CODES.has(code) || code.startsWith("08")) {
    return new ServiceUnavailableError();
  }
  if (code === "23505") {
    return new ConflictError("El recurso ya existe");
  }
  if (code === "23503") {
    return new ConflictError("El recurso está relacionado con otros datos");
  }
  if (code === "23514") {
    return new UnprocessableEntityError("Los datos no cumplen las restricciones definidas");
  }
  if (code.startsWith("22")) {
    return new BadRequestError("Alguno de los datos enviados tiene un formato inválido");
  }
  return undefined;
}

function fromHttpParser(err: unknown): AppError | undefined {
  if (typeof err !== "object" || err === null) {
    return undefined;
  }
  const type = "type" in err && typeof err.type === "string" ? err.type : undefined;

  if (type === "entity.too.large") {
    return new PayloadTooLargeError();
  }
  if (type === "entity.parse.failed" || (err instanceof SyntaxError && "body" in err)) {
    return new InvalidJsonError();
  }
  if (type === "encoding.unsupported" || type === "charset.unsupported") {
    return new BadRequestError("La codificación de la petición no está soportada");
  }
  return undefined;
}

export function normalizeError(err: unknown): AppError {
  if (err instanceof AppError) {
    return err;
  }
  if (err instanceof ZodError) {
    return ValidationError.fromZod(err);
  }

  const parserError = fromHttpParser(err);
  if (parserError) {
    return parserError;
  }

  const code = readCode(err);
  if (code) {
    const databaseError = fromDatabaseCode(code);
    if (databaseError) {
      return databaseError;
    }
  }

  return new InternalServerError();
}