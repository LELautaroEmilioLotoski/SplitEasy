import { QueryFailedError } from "typeorm";
import { z } from "zod";
import { describe, expect, it } from "vitest";
import {
  DuplicateParticipantError,
  ExpenseNotFoundError,
  GroupNotFoundError,
  InactiveParticipantError,
  InvalidDistributionError,
  ParticipantNotFoundError,
  ParticipantNotInGroupError,
  SettlementNotFoundError,
  normalizeError,
} from "../../src/errors";

const databaseError = (code: string) =>
  new QueryFailedError("SELECT 1", [], Object.assign(new Error("fallo simulado"), { code }));

const withType = (type: string, error: Error = new Error("fallo simulado")) =>
  Object.assign(error, { type });

const zodError = z.object({ name: z.string() }).safeParse({}).error;

const cases = [
  { name: "PostgreSQL 23505 único", input: databaseError("23505"), status: 409, code: "CONFLICT" },
  { name: "PostgreSQL 23503 clave foránea", input: databaseError("23503"), status: 409, code: "CONFLICT" },
  { name: "PostgreSQL 23514 check", input: databaseError("23514"), status: 422, code: "UNPROCESSABLE_ENTITY" },
  { name: "PostgreSQL 22P02 uuid inválido", input: databaseError("22P02"), status: 400, code: "BAD_REQUEST" },
  { name: "PostgreSQL 22021 carácter nulo", input: databaseError("22021"), status: 400, code: "BAD_REQUEST" },
  { name: "PostgreSQL 22001 texto largo", input: databaseError("22001"), status: 400, code: "BAD_REQUEST" },
  { name: "PostgreSQL 57P01 apagándose", input: databaseError("57P01"), status: 503, code: "SERVICE_UNAVAILABLE" },
  { name: "PostgreSQL 53300 sin conexiones", input: databaseError("53300"), status: 503, code: "SERVICE_UNAVAILABLE" },
  { name: "PostgreSQL 08006 conexión caída", input: databaseError("08006"), status: 503, code: "SERVICE_UNAVAILABLE" },
  { name: "PostgreSQL 42P01 tabla inexistente", input: databaseError("42P01"), status: 500, code: "INTERNAL_ERROR" },
  {
    name: "ECONNREFUSED",
    input: Object.assign(new Error("connect ECONNREFUSED"), { code: "ECONNREFUSED" }),
    status: 503,
    code: "SERVICE_UNAVAILABLE",
  },
  { name: "body-parser demasiado grande", input: withType("entity.too.large"), status: 413, code: "PAYLOAD_TOO_LARGE" },
  {
    name: "body-parser JSON inválido",
    input: withType("entity.parse.failed", new SyntaxError("Unexpected token")),
    status: 400,
    code: "INVALID_JSON",
  },
  { name: "body-parser charset", input: withType("charset.unsupported"), status: 400, code: "BAD_REQUEST" },
  { name: "body-parser encoding", input: withType("encoding.unsupported"), status: 400, code: "BAD_REQUEST" },
  { name: "ZodError", input: zodError, status: 400, code: "VALIDATION_ERROR" },
  { name: "Error desconocido", input: new Error("boom"), status: 500, code: "INTERNAL_ERROR" },
  { name: "valor que no es un Error", input: "texto suelto", status: 500, code: "INTERNAL_ERROR" },
  { name: "GroupNotFoundError", input: new GroupNotFoundError(), status: 404, code: "GROUP_NOT_FOUND" },
  { name: "ParticipantNotFoundError", input: new ParticipantNotFoundError("p1"), status: 404, code: "PARTICIPANT_NOT_FOUND" },
  { name: "ExpenseNotFoundError", input: new ExpenseNotFoundError("e1"), status: 404, code: "EXPENSE_NOT_FOUND" },
  { name: "SettlementNotFoundError", input: new SettlementNotFoundError("s1"), status: 404, code: "SETTLEMENT_NOT_FOUND" },
  { name: "DuplicateParticipantError", input: new DuplicateParticipantError("Ana"), status: 409, code: "PARTICIPANT_DUPLICATED" },
  { name: "ParticipantNotInGroupError", input: new ParticipantNotInGroupError("p1"), status: 422, code: "PARTICIPANT_NOT_IN_GROUP" },
  { name: "InactiveParticipantError", input: new InactiveParticipantError("p1"), status: 422, code: "PARTICIPANT_INACTIVE" },
  {
    name: "InvalidDistributionError",
    input: new InvalidDistributionError("Los porcentajes deben sumar 100", { sum: 90 }),
    status: 422,
    code: "INVALID_DISTRIBUTION",
  },
];

describe("normalizeError", () => {
  it.each(cases)("$name -> $status $code", ({ input, status, code }) => {
    const result = normalizeError(input);
    expect(result.statusCode).toBe(status);
    expect(result.code).toBe(code);
  });

  it("no filtra detalles internos en los errores desconocidos", () => {
    const result = normalizeError(new Error("password=secreto en la consulta"));
    expect(result.message).toBe("Error interno del servidor");
    expect(result.details).toBeUndefined();
  });

  it("serializa los errores con el formato { error: { code, message, details } }", () => {
    expect(new DuplicateParticipantError("Ana").toJSON()).toEqual({
      error: {
        code: "PARTICIPANT_DUPLICATED",
        message: 'Ya existe un participante llamado "Ana" en el grupo',
        details: { name: "Ana" },
      },
    });
  });
});