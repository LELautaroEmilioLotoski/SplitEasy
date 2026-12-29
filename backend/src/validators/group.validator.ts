import { z } from "zod";
import { participantName } from "./participant.validator";

const MAX_PARTICIPANTS = 50;

const withoutNullChars = (value: string) => !value.includes("\u0000");
const nullCharsMessage = "Contiene caracteres no permitidos";

export const createGroupSchema = z.object({
  name: z
    .string({ message: "El nombre es obligatorio" })
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(100, "El nombre no puede superar los 100 caracteres")
    .refine(withoutNullChars, nullCharsMessage),
  description: z
    .string()
    .trim()
    .max(500, "La descripción no puede superar los 500 caracteres")
    .refine(withoutNullChars, nullCharsMessage)
    .optional(),
  participants: z
    .array(participantName)
    .max(MAX_PARTICIPANTS, `No puede haber más de ${MAX_PARTICIPANTS} participantes`)
    .refine(
      (names) => new Set(names.map((name) => name.toLowerCase())).size === names.length,
      "Hay nombres de participantes repetidos"
    )
    .optional(),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;