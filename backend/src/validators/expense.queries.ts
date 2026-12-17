import { FindOptionsRelations } from "typeorm";
import { AppDataSource } from "../config/data-source";
import { Expense } from "../entities/Expense";

const expenseRelations: FindOptionsRelations<Expense> = {
  payer: true,
  shares: { participant: true },
};

export function findExpensesByGroupId(groupId: string): Promise<Expense[]> {
  return AppDataSource.getRepository(Expense).find({
    where: { groupId },
    relations: expenseRelations,
    order: { expenseDate: "DESC", createdAt: "DESC" },
  });
}

export function findExpenseById(groupId: string, expenseId: string): Promise<Expense | null> {
  return AppDataSource.getRepository(Expense).findOne({
    where: { id: expenseId, groupId },
    relations: expenseRelations,
  });
}