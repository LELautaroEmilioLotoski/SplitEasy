import { ZodError } from "zod";
import { AppError } from "./apperror";
import { ErrorCode } from "./errorcode";

export class BadRequestError extends AppError {
  override readonly statusCode: number = 400;
  override readonly code: ErrorCode = ErrorCode.BAD_REQUEST;

  constructor(message = "La petición no es válida", details?: unknown) {
    super(message, details);
  }
}

export class ValidationError extends BadRequestError {
  override readonly code: ErrorCode = ErrorCode.VALIDATION_ERROR;

  constructor(details?: unknown, message = "Datos inválidos") {
    super(message, details);
  }

  static fromZod(error: ZodError): ValidationError {
    return new ValidationError(
      error.issues.map((issue) => ({
        path: issue.path.map(String).join("."),
        message: issue.message,
      }))
    );
  }
}

export class InvalidJsonError extends BadRequestError {
  override readonly code: ErrorCode = ErrorCode.INVALID_JSON;

  constructor(message = "El cuerpo de la petición no es un JSON válido") {
    super(message);
  }
}

export class NotFoundError extends AppError {
  override readonly statusCode: number = 404;
  override readonly code: ErrorCode = ErrorCode.NOT_FOUND;

  constructor(message = "Recurso no encontrado", details?: unknown) {
    super(message, details);
  }
}

export class ConflictError extends AppError {
  override readonly statusCode: number = 409;
  override readonly code: ErrorCode = ErrorCode.CONFLICT;

  constructor(message = "El recurso entra en conflicto con el estado actual", details?: unknown) {
    super(message, details);
  }
}

export class UnprocessableEntityError extends AppError {
  override readonly statusCode: number = 422;
  override readonly code: ErrorCode = ErrorCode.UNPROCESSABLE_ENTITY;

  constructor(message = "Los datos no cumplen las reglas de negocio", details?: unknown) {
    super(message, details);
  }
}

export class PayloadTooLargeError extends AppError {
  override readonly statusCode: number = 413;
  override readonly code: ErrorCode = ErrorCode.PAYLOAD_TOO_LARGE;

  constructor(message = "El cuerpo de la petición es demasiado grande") {
    super(message);
  }
}

export class InternalServerError extends AppError {
  override readonly statusCode: number = 500;
  override readonly code: ErrorCode = ErrorCode.INTERNAL_ERROR;

  constructor(message = "Error interno del servidor") {
    super(message);
  }
}

export class ServiceUnavailableError extends AppError {
  override readonly statusCode: number = 503;
  override readonly code: ErrorCode = ErrorCode.SERVICE_UNAVAILABLE;

  constructor(message = "El servicio no está disponible, intentá nuevamente en unos minutos") {
    super(message);
  }
}