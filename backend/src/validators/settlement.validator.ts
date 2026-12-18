import { z } from "zod";

export const updateSettlementSchema = z.object({
  isPaid: z.boolean({ message: "isPaid debe ser verdadero o falso" }),
});

export type UpdateSettlementInput = z.infer<typeof updateSettlementSchema>;