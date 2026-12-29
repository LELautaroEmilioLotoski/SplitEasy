import { z } from "zod";


export const participantName = z
  .string({ message: "El nombre es obligatorio" })
  .trim()
  .min(1, "El nombre es obligatorio")
  .max(60, "El nombre no puede superar los 60 caracteres")
  .refine((value) => !value.includes("\u0000"), "Contiene caracteres no permitidos");

export const createParticipantSchema = z.object({
  name: participantName,
});

export const updateParticipantSchema = z
  .object({
    name: participantName.optional(),
    isActive: z.boolean({ message: "isActive debe ser verdadero o falso" }).optional(),
  })
  .refine((data) => data.name !== undefined || data.isActive !== undefined, {
    message: "Debés enviar al menos un campo para modificar",
  });

export type CreateParticipantInput = z.infer<typeof createParticipantSchema>;
export type UpdateParticipantInput = z.infer<typeof updateParticipantSchema>;