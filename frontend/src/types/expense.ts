import type { Expense } from "./group";

export type DistributionInput =
  | { type: "equal"; participantIds: string[] }
  | { type: "percentage"; shares: Array<{ participantId: string; percentage: number }> };

export interface CreateExpenseInput {
  description: string;
  amount: number;
  payerId: string;
  expenseDate: string;
  distribution: DistributionInput;
}

export interface ExpenseResponse {
  expense: Expense;
}