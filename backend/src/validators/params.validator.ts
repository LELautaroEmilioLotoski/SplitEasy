import { z } from "zod";

export const tokenParamSchema = z.object({
  token: z
    .string()
    .min(1, "El token del grupo es obligatorio")
    .max(64, "El token del grupo no es válido")
    .regex(/^[A-Za-z0-9_-]+$/, "El token del grupo no es válido"),
});

export const participantIdParamSchema = z.object({
  id: z.string().uuid("El identificador del participante no es válido"),
});

export const expenseIdParamSchema = z.object({
  id: z.string().uuid("El identificador del gasto no es válido"),
});

export const settlementIdParamSchema = z.object({
  id: z.string().uuid("El identificador de la transferencia no es válido"),
});