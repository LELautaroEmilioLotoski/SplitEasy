import type { CreateExpenseInput, ExpenseResponse } from "../types/expense";
import { apiRequest } from "./ApiClient.ts";


export function createExpense(token: string, input: CreateExpenseInput): Promise<ExpenseResponse> {
  return apiRequest<ExpenseResponse>(`/api/groups/${encodeURIComponent(token)}/expenses`, {
    method: "POST",
    body: input,
  });
}