interface FieldDetail {
  path: string;
  message: string;
}

function isFieldDetail(value: unknown): value is FieldDetail {
  return (
    typeof value === "object" &&
    value !== null &&
    "path" in value &&
    "message" in value &&
    typeof value.path === "string" &&
    typeof value.message === "string"
  );
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static network(): ApiError {
    return new ApiError(
      0,
      "NETWORK_ERROR",
      "No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo."
    );
  }

  static fromResponse(status: number, payload: unknown): ApiError {
    const error =
      typeof payload === "object" && payload !== null && "error" in payload ? payload.error : null;

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      "message" in error &&
      typeof error.code === "string" &&
      typeof error.message === "string"
    ) {
      return new ApiError(status, error.code, error.message, "details" in error ? error.details : undefined);
    }

    return new ApiError(
      status,
      "UNEXPECTED_RESPONSE",
      "El servidor respondió de forma inesperada. Intentá de nuevo en unos minutos."
    );
  }

  fieldErrors(): Record<string, string> {
    if (this.code !== "VALIDATION_ERROR" || !Array.isArray(this.details)) {
      return {};
    }

    const result: Record<string, string> = {};

    for (const item of this.details) {
      if (isFieldDetail(item)) {
        const field = item.path.split(".")[0];
        if (field && !(field in result)) {
          result[field] = item.message;
        }
      }
    }

    return result;
  }
}