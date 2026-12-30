import { describe, expect, it } from "vitest";
import type { ZodType } from "zod";
import { createExpenseSchema, updateExpenseSchema } from "../../src/validators/expense.validator";
import { createGroupSchema } from "../../src/validators/group.validator";
import {
  expenseIdParamSchema,
  participantIdParamSchema,
  settlementIdParamSchema,
  tokenParamSchema,
} from "../../src/validators/params.validator";
import {
  createParticipantSchema,
  updateParticipantSchema,
} from "../../src/validators/participant.validator";
import { updateSettlementSchema } from "../../src/validators/settlement.validator";

const ANA = "3f2b8c1e-5a4d-4e6f-8a9b-1c2d3e4f5a6b";
const BRUNO = "7c9e6679-7425-40de-944b-e07fc1f90ae7";

interface InvalidCase {
  label: string;
  input: unknown;
  path: string;
}

function issuePaths(schema: ZodType, input: unknown): string[] | null {
  const result = schema.safeParse(input);
  return result.success ? null : result.error.issues.map((issue) => issue.path.map(String).join("."));
}

function matchesPath(paths: string[], expected: string): boolean {
  return paths.some((path) => path === expected || (expected !== "" && path.startsWith(`${expected}.`)));
}

function expectInvalid(schema: ZodType, cases: InvalidCase[]): void {
  it.each(cases)("rechaza: $label", ({ input, path }) => {
    const paths = issuePaths(schema, input);
    expect(paths).not.toBeNull();
    expect(matchesPath(paths ?? [], path)).toBe(true);
  });
}

function expectValid(schema: ZodType, cases: Array<{ label: string; input: unknown }>): void {
  it.each(cases)("acepta: $label", ({ input }) => {
    expect(schema.safeParse(input).success).toBe(true);
  });
}

const fiftyOne = Array.from({ length: 51 }, (_, index) => `Persona ${index}`);

describe("createGroupSchema", () => {
  expectValid(createGroupSchema, [
    { label: "solo el nombre", input: { name: "Viaje" } },
    { label: "nombre, descripción y participantes", input: { name: "Viaje", description: "Enero", participants: ["Ana", "Bruno"] } },
    { label: "nombre de exactamente 100 caracteres", input: { name: "a".repeat(100) } },
    { label: "campos desconocidos (se ignoran)", input: { name: "Viaje", shareToken: "hackeado" } },
  ]);

  expectInvalid(createGroupSchema, [
    { label: "sin nombre", input: {}, path: "name" },
    { label: "nombre vacío", input: { name: "" }, path: "name" },
    { label: "nombre solo espacios", input: { name: "   " }, path: "name" },
    { label: "nombre numérico", input: { name: 123 }, path: "name" },
    { label: "nombre null", input: { name: null }, path: "name" },
    { label: "nombre de 101 caracteres", input: { name: "a".repeat(101) }, path: "name" },
    { label: "nombre con carácter nulo", input: { name: "a\u0000b" }, path: "name" },
    { label: "descripción numérica", input: { name: "x", description: 5 }, path: "description" },
    { label: "descripción de 501 caracteres", input: { name: "x", description: "a".repeat(501) }, path: "description" },
    { label: "participantes que no son una lista", input: { name: "x", participants: "Ana" }, path: "participants" },
    { label: "participante vacío", input: { name: "x", participants: ["Ana", ""] }, path: "participants" },
    { label: "participante numérico", input: { name: "x", participants: [5] }, path: "participants" },
    { label: "participante de 61 caracteres", input: { name: "x", participants: ["a".repeat(61)] }, path: "participants" },
    { label: "participantes repetidos sin distinguir mayúsculas", input: { name: "x", participants: ["Ana", "ana"] }, path: "participants" },
    { label: "51 participantes", input: { name: "x", participants: fiftyOne }, path: "participants" },
  ]);

  it("recorta los espacios del nombre y de los participantes", () => {
    const result = createGroupSchema.parse({ name: "  Viaje  ", participants: ["  Ana  "] });
    expect(result.name).toBe("Viaje");
    expect(result.participants).toEqual(["Ana"]);
  });
});

describe("createParticipantSchema", () => {
  expectValid(createParticipantSchema, [{ label: "un nombre", input: { name: "Ana" } }]);

  expectInvalid(createParticipantSchema, [
    { label: "sin nombre", input: {}, path: "name" },
    { label: "nombre vacío", input: { name: "" }, path: "name" },
    { label: "nombre solo espacios", input: { name: "   " }, path: "name" },
    { label: "nombre numérico", input: { name: 5 }, path: "name" },
    { label: "nombre de 61 caracteres", input: { name: "a".repeat(61) }, path: "name" },
    { label: "nombre con carácter nulo", input: { name: "a\u0000b" }, path: "name" },
  ]);
});

describe("updateParticipantSchema", () => {
  expectValid(updateParticipantSchema, [
    { label: "solo isActive", input: { isActive: false } },
    { label: "solo name", input: { name: "Ana María" } },
    { label: "ambos campos", input: { name: "Ana", isActive: true } },
  ]);

  expectInvalid(updateParticipantSchema, [
    { label: "cuerpo vacío", input: {}, path: "" },
    { label: "isActive como texto", input: { isActive: "si" }, path: "isActive" },
    { label: "name vacío", input: { name: "" }, path: "name" },
  ]);
});

describe("createExpenseSchema", () => {
  const equal = {
    description: "Cena",
    amount: 9000,
    payerId: ANA,
    expenseDate: "2026-12-15",
    distribution: { type: "equal", participantIds: [ANA, BRUNO] },
  };

  const percentage = {
    ...equal,
    distribution: {
      type: "percentage",
      shares: [
        { participantId: ANA, percentage: 60 },
        { participantId: BRUNO, percentage: 40 },
      ],
    },
  };

  expectValid(createExpenseSchema, [
    { label: "reparto igualitario", input: equal },
    { label: "reparto por porcentajes", input: percentage },
    { label: "con categoría", input: { ...equal, category: "comida" } },
    { label: "importe máximo", input: { ...equal, amount: 2147483647 } },
  ]);

  expectInvalid(createExpenseSchema, [
    { label: "cuerpo vacío", input: {}, path: "description" },
    { label: "descripción solo espacios", input: { ...equal, description: "   " }, path: "description" },
    { label: "descripción de 201 caracteres", input: { ...equal, description: "a".repeat(201) }, path: "description" },
    { label: "importe 0", input: { ...equal, amount: 0 }, path: "amount" },
    { label: "importe negativo", input: { ...equal, amount: -100 }, path: "amount" },
    { label: "importe con decimales", input: { ...equal, amount: 150.5 }, path: "amount" },
    { label: "importe como texto", input: { ...equal, amount: "1000" }, path: "amount" },
    { label: "importe sobre el máximo", input: { ...equal, amount: 2147483648 }, path: "amount" },
    { label: "sin importe", input: { ...equal, amount: undefined }, path: "amount" },
    { label: "pagador inválido", input: { ...equal, payerId: "no-es-uuid" }, path: "payerId" },
    { label: "sin pagador", input: { ...equal, payerId: undefined }, path: "payerId" },
    { label: "fecha con formato incorrecto", input: { ...equal, expenseDate: "15/12/2026" }, path: "expenseDate" },
    { label: "fecha inexistente", input: { ...equal, expenseDate: "2026-02-30" }, path: "expenseDate" },
    { label: "sin fecha", input: { ...equal, expenseDate: undefined }, path: "expenseDate" },
    { label: "sin distribución", input: { ...equal, distribution: undefined }, path: "distribution" },
    { label: "tipo de distribución desconocido", input: { ...equal, distribution: { type: "otro" } }, path: "distribution" },
    { label: "igualitario con lista vacía", input: { ...equal, distribution: { type: "equal", participantIds: [] } }, path: "distribution" },
    { label: "igualitario con id inválido", input: { ...equal, distribution: { type: "equal", participantIds: ["123"] } }, path: "distribution" },
    { label: "porcentajes con lista vacía", input: { ...equal, distribution: { type: "percentage", shares: [] } }, path: "distribution" },
    {
      label: "porcentaje 0",
      input: { ...equal, distribution: { type: "percentage", shares: [{ participantId: ANA, percentage: 0 }] } },
      path: "distribution",
    },
    {
      label: "porcentaje mayor a 100",
      input: { ...equal, distribution: { type: "percentage", shares: [{ participantId: ANA, percentage: 101 }] } },
      path: "distribution",
    },
    {
      label: "porcentaje como texto",
      input: { ...equal, distribution: { type: "percentage", shares: [{ participantId: ANA, percentage: "100" }] } },
      path: "distribution",
    },
    { label: "categoría de 51 caracteres", input: { ...equal, category: "a".repeat(51) }, path: "category" },
  ]);
});

describe("updateExpenseSchema", () => {
  expectValid(updateExpenseSchema, [
    { label: "solo la descripción", input: { description: "Nueva" } },
    { label: "solo el importe", input: { amount: 1000 } },
    { label: "solo el pagador", input: { payerId: ANA } },
  ]);

  expectInvalid(updateExpenseSchema, [
    { label: "cuerpo vacío", input: {}, path: "" },
    { label: "importe 0", input: { amount: 0 }, path: "amount" },
    { label: "fecha inexistente", input: { expenseDate: "2026-02-30" }, path: "expenseDate" },
  ]);
});

describe("updateSettlementSchema", () => {
  expectValid(updateSettlementSchema, [
    { label: "isActive verdadero", input: { isPaid: true } },
    { label: "isActive falso", input: { isPaid: false } },
  ]);

  expectInvalid(updateSettlementSchema, [
    { label: "cuerpo vacío", input: {}, path: "isPaid" },
    { label: "texto", input: { isPaid: "si" }, path: "isPaid" },
    { label: "null", input: { isPaid: null }, path: "isPaid" },
  ]);
});

describe("parámetros de la ruta", () => {
  expectValid(tokenParamSchema, [
    { label: "un token generado por el servidor", input: { token: "xMgYZyCLMJEs9k896tdf113fXHwNWnpl" } },
    { label: "un token con guiones", input: { token: "abc-DEF_123" } },
  ]);

  expectInvalid(tokenParamSchema, [
    { label: "token con espacios", input: { token: "token raro" }, path: "token" },
    { label: "token de 65 caracteres", input: { token: "a".repeat(65) }, path: "token" },
    { label: "token vacío", input: { token: "" }, path: "token" },
    { label: "token con caracteres especiales", input: { token: "abc$%" }, path: "token" },
  ]);

  for (const [name, schema] of [
    ["participante", participantIdParamSchema],
    ["gasto", expenseIdParamSchema],
    ["transferencia", settlementIdParamSchema],
  ] as const) {
    describe(`id de ${name}`, () => {
      expectValid(schema, [{ label: "un uuid válido", input: { id: ANA } }]);
      expectInvalid(schema, [
        { label: "texto cualquiera", input: { id: "no-es-uuid" }, path: "id" },
        { label: "número", input: { id: "123" }, path: "id" },
      ]);
    });
  }
});