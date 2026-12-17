import { z } from "zod";

const MAX_AMOUNT_CENTS = 2147483647;
const MAX_PARTICIPANTS = 50;

const withoutNullChars = (value: string) => !value.includes("\u0000");
const nullCharsMessage = "Contiene caracteres no permitidos";

const isRealDate = (value: string): boolean => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const description = z
  .string({ message: "La descripción es obligatoria" })
  .trim()
  .min(1, "La descripción es obligatoria")
  .max(200, "La descripción no puede superar los 200 caracteres")
  .refine(withoutNullChars, nullCharsMessage);

const amount = z
  .number({ message: "El importe debe ser un número entero de centavos" })
  .int("El importe debe ser un número entero de centavos")
  .positive("El importe debe ser mayor a 0")
  .max(MAX_AMOUNT_CENTS, "El importe supera el máximo permitido");

const category = z
  .string()
  .trim()
  .max(50, "La categoría no puede superar los 50 caracteres")
  .refine(withoutNullChars, nullCharsMessage);

const expenseDate = z
  .string({ message: "La fecha es obligatoria" })
  .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener formato AAAA-MM-DD")
  .refine(isRealDate, "La fecha no es válida");

const participantId = z.string().uuid("El identificador del participante no es válido");

const percentage = z
  .number({ message: "El porcentaje debe ser un número" })
  .gt(0, "El porcentaje debe ser mayor a 0")
  .max(100, "El porcentaje no puede superar 100");

const equalDistribution = z.object({
  type: z.literal("equal"),
  participantIds: z
    .array(participantId)
    .min(1, "Debés indicar al menos un participante")
    .max(MAX_PARTICIPANTS, `No puede haber más de ${MAX_PARTICIPANTS} participantes`),
});

const percentageDistribution = z.object({
  type: z.literal("percentage"),
  shares: z
    .array(z.object({ participantId, percentage }))
    .min(1, "Debés indicar al menos un participante")
    .max(MAX_PARTICIPANTS, `No puede haber más de ${MAX_PARTICIPANTS} participantes`),
});

export const distributionSchema = z.discriminatedUnion("type", [
  equalDistribution,
  percentageDistribution,
]);

export const createExpenseSchema = z.object({
  description,
  amount,
  payerId: participantId,
  category: category.optional(),
  expenseDate,
  distribution: distributionSchema,
});

export const updateExpenseSchema = z
  .object({
    description: description.optional(),
    amount: amount.optional(),
    payerId: participantId.optional(),
    category: category.optional(),
    expenseDate: expenseDate.optional(),
    distribution: distributionSchema.optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "Debés enviar al menos un campo para modificar",
  });

export type DistributionInput = z.infer<typeof distributionSchema>;
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;