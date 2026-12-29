import { randomBytes } from "node:crypto";
import { AppDataSource } from "../config/data-source";
import { Group } from "../entities/Group";
import { Participant } from "../entities/Participant";
import { GroupNotFoundError } from "../errors";
import { toExpenseResponse, toParticipantResponse } from "../utils/serializers";
import { CreateGroupInput } from "../validators/group.validator";
import { calculateBalances, summarizeBalances } from "./balance.service";
import { findExpensesByGroupId } from "../validators/expense.queries";
import { Settlement } from "../entities/Settlement";

const generateShareToken = (): string => randomBytes(24).toString("base64url");

export async function createGroup(
  input: CreateGroupInput
): Promise<{ group: Group; participants: Participant[] }> {
  return AppDataSource.transaction(async (manager) => {
    const group = await manager.save(
      manager.create(Group, {
        name: input.name,
        description: input.description ? input.description : null,
        shareToken: generateShareToken(),
      })
    );

    const names = input.participants ?? [];
    const createdAtBase = Date.now();

    const participants =
      names.length > 0
        ? await manager.save(
            manager.create(
              Participant,
              names.map((name, index) => ({
                groupId: group.id,
                name,
                isActive: true,
                createdAt: new Date(createdAtBase + index),
              }))
            )
          )
        : [];

    return { group, participants };
  });
}
export async function findGroupByToken(token: string): Promise<Group> {
  const group = await AppDataSource.getRepository(Group).findOne({
    where: { shareToken: token },
  });

  if (!group) {
    throw new GroupNotFoundError();
  }

  return group;
}

export async function getGroupDetail(token: string) {
  const group = await findGroupByToken(token);

  const [participants, expenses, paidSettlements] = await Promise.all([
    AppDataSource.getRepository(Participant).find({
      where: { groupId: group.id },
      order: { createdAt: "ASC" },
    }),
    findExpensesByGroupId(group.id),
    AppDataSource.getRepository(Settlement).find({
      where: { groupId: group.id, isPaid: true },
    }),
  ]);

  const balances = calculateBalances(participants, expenses, paidSettlements);
  const { allSettled, pendingAmount } = summarizeBalances(balances);

  return {
    group: {
      name: group.name,
      description: group.description,
      shareToken: group.shareToken,
      createdAt: group.createdAt,
      updatedAt: group.updatedAt,
    },
    participants: participants.map(toParticipantResponse),
    expenses: expenses.map(toExpenseResponse),
    balances,
    totalSpent: expenses.reduce((sum, expense) => sum + expense.amount, 0),
    settlementStatus: { allSettled, pendingAmount },
  };
}
