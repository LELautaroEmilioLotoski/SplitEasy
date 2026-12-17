import { Request, Response } from "express";
import * as expenseService from "../services/expense.service";
import { toExpenseResponse } from "../utils/serializers";

export async function createExpenseHandler(req: Request, res: Response): Promise<void> {
  const expense = await expenseService.createExpense(String(req.params.token), req.body);
  res.status(201).json({ expense: toExpenseResponse(expense) });
}

export async function listExpensesHandler(req: Request, res: Response): Promise<void> {
  const expenses = await expenseService.listExpenses(String(req.params.token));
  res.json({ expenses: expenses.map(toExpenseResponse) });
}

export async function updateExpenseHandler(req: Request, res: Response): Promise<void> {
  const expense = await expenseService.updateExpense(
    String(req.params.token),
    String(req.params.id),
    req.body
  );
  res.json({ expense: toExpenseResponse(expense) });
}

export async function deleteExpenseHandler(req: Request, res: Response): Promise<void> {
  await expenseService.deleteExpense(String(req.params.token), String(req.params.id));
  res.status(204).send();
}