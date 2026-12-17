import { EntityManager, In } from "typeorm";
import { AppDataSource } from "../config/data-source";
import { Expense } from "../entities/Expense";
import { ExpenseShare } from "../entities/ExpenseShare";
import { Participant } from "../entities/Participant";
import {
  ExpenseNotFoundError,
  InactiveParticipantError,
  ParticipantNotInGroupError,
} from "../errors";
import {
  CreateExpenseInput,
  DistributionInput,
  UpdateExpenseInput,
} from "../validators/expense.validator";
import { distributeByPercentage, distributeEqually, ShareResult } from "./distribution.service";

import { findGroupByToken } from "./group.service";
import { findExpenseById, findExpensesByGroupId } from "../validators/expense.queries";

function calculateShares(amount: number, distribution: DistributionInput): ShareResult[] {
  if (distribution.type === "equal") {
    return distributeEqually(amount, distribution.participantIds);
  }
  return distributeByPercentage(amount, distribution.shares);
}

function rebuildDistribution(shares: ExpenseShare[]): DistributionInput {
  if (shares.every((share) => share.percentage !== null)) {
    return {
      type: "percentage",
      shares: shares.map((share) => ({
        participantId: share.participantId,
        percentage: share.percentage as number,
      })),
    };
  }
  return { type: "equal", participantIds: shares.map((share) => share.participantId) };
}

async function assertParticipantsUsable(
  manager: EntityManager,
  groupId: string,
  participantIds: string[],
  inactiveAllowed: Set<string>
): Promise<void> {
  const uniqueIds = [...new Set(participantIds)];
  const found = await manager.find(Participant, { where: { groupId, id: In(uniqueIds) } });
  const byId = new Map(found.map((participant) => [participant.id, participant]));

  for (const id of uniqueIds) {
    const participant = byId.get(id);
    if (!participant) {
      throw new ParticipantNotInGroupError(id);
    }
    if (!participant.isActive && !inactiveAllowed.has(id)) {
      throw new InactiveParticipantError(id);
    }
  }
}

function buildShareEntities(manager: EntityManager, expenseId: string, shares: ShareResult[]) {
  return manager.create(
    ExpenseShare,
    shares.map((share) => ({
      expenseId,
      participantId: share.participantId,
      percentage: share.percentage,
      shareAmount: share.shareAmount,
    }))
  );
}

async function loadExpense(groupId: string, expenseId: string): Promise<Expense> {
  const expense = await findExpenseById(groupId, expenseId);
  if (!expense) {
    throw new ExpenseNotFoundError(expenseId);
  }
  return expense;
}

export async function createExpense(token: string, input: CreateExpenseInput): Promise<Expense> {
  const group = await findGroupByToken(token);
  const shares = calculateShares(input.amount, input.distribution);

  const expenseId = await AppDataSource.transaction(async (manager) => {
    await assertParticipantsUsable(
      manager,
      group.id,
      [input.payerId, ...shares.map((share) => share.participantId)],
      new Set()
    );

    const expense = await manager.save(
      manager.create(Expense, {
        groupId: group.id,
        payerId: input.payerId,
        description: input.description,
        amount: input.amount,
        category: input.category || "general",
        expenseDate: input.expenseDate,
      })
    );

    await manager.save(buildShareEntities(manager, expense.id, shares));

    return expense.id;
  });

  return loadExpense(group.id, expenseId);
}

export async function listExpenses(token: string): Promise<Expense[]> {
  const group = await findGroupByToken(token);
  return findExpensesByGroupId(group.id);
}

export async function updateExpense(
  token: string,
  expenseId: string,
  input: UpdateExpenseInput
): Promise<Expense> {
  const group = await findGroupByToken(token);

  await AppDataSource.transaction(async (manager) => {
    const expense = await manager.findOne(Expense, {
      where: { id: expenseId, groupId: group.id },
      lock: { mode: "pessimistic_write" },
    });

    if (!expense) {
      throw new ExpenseNotFoundError(expenseId);
    }

    const currentShares = await manager.find(ExpenseShare, { where: { expenseId: expense.id } });
    const currentParticipantIds = new Set([
      expense.payerId,
      ...currentShares.map((share) => share.participantId),
    ]);

    const nextAmount = input.amount ?? expense.amount;
    const nextPayerId = input.payerId ?? expense.payerId;
    const shouldRecalculate = input.amount !== undefined || input.distribution !== undefined;

    const nextShares = shouldRecalculate
      ? calculateShares(nextAmount, input.distribution ?? rebuildDistribution(currentShares))
      : null;

    await assertParticipantsUsable(
      manager,
      group.id,
      [nextPayerId, ...(nextShares ? nextShares.map((share) => share.participantId) : [])],
      currentParticipantIds
    );

    expense.description = input.description ?? expense.description;
    expense.amount = nextAmount;
    expense.payerId = nextPayerId;
    expense.category =
      input.category !== undefined ? input.category || "general" : expense.category;
    expense.expenseDate = input.expenseDate ?? expense.expenseDate;

    await manager.save(expense);

    if (nextShares) {
      await manager.delete(ExpenseShare, { expenseId: expense.id });
      await manager.save(buildShareEntities(manager, expense.id, nextShares));
    }
  });

  return loadExpense(group.id, expenseId);
}

export async function deleteExpense(token: string, expenseId: string): Promise<void> {
  const group = await findGroupByToken(token);

  const result = await AppDataSource.getRepository(Expense).delete({
    id: expenseId,
    groupId: group.id,
  });

  if (!result.affected) {
    throw new ExpenseNotFoundError(expenseId);
  }
}