import { EntityManager } from "typeorm";
import { AppDataSource } from "../config/data-source";
import { Expense } from "../entities/Expense";
import { Group } from "../entities/Group";
import { Participant } from "../entities/Participant";
import { Settlement } from "../entities/Settlement";
import { SettlementNotFoundError } from "../errors";
import { UpdateSettlementInput } from "../validators/settlement.validator";
import { calculateBalances, summarizeBalances } from "./balance.service";
import { findGroupByToken } from "./group.service";
import { generateTransfers, transfersSettleBalances } from "./settlement.algorithm";

interface GroupFinanceData {
  participants: Participant[];
  expenses: Expense[];
  settlements: Settlement[];
}

async function lockGroup(manager: EntityManager, groupId: string): Promise<void> {
  await manager.findOne(Group, { where: { id: groupId }, lock: { mode: "pessimistic_write" } });
}

async function loadFinanceData(manager: EntityManager, groupId: string): Promise<GroupFinanceData> {
  const participants = await manager.find(Participant, {
    where: { groupId },
    order: { createdAt: "ASC" },
  });
  const expenses = await manager.find(Expense, {
    where: { groupId },
    relations: { shares: true },
  });
  const settlements = await manager.find(Settlement, { where: { groupId } });

  return { participants, expenses, settlements };
}

async function syncPendingSettlements(
  manager: EntityManager,
  groupId: string
): Promise<GroupFinanceData> {
  const data = await loadFinanceData(manager, groupId);
  const paid = data.settlements.filter((settlement) => settlement.isPaid);
  const pending = data.settlements.filter((settlement) => !settlement.isPaid);

  const balances = calculateBalances(data.participants, data.expenses, paid);
  const entries = balances.map((balance) => ({
    participantId: balance.participantId,
    amount: balance.remaining,
  }));

  if (transfersSettleBalances(entries, pending)) {
    return data;
  }

  if (pending.length > 0) {
    await manager.remove(pending);
  }

  const transfers = generateTransfers(entries);
  const created =
    transfers.length > 0
      ? await manager.save(
          manager.create(
            Settlement,
            transfers.map((transfer) => ({
              groupId,
              fromParticipantId: transfer.fromParticipantId,
              toParticipantId: transfer.toParticipantId,
              amount: transfer.amount,
              isPaid: false,
              paidAt: null,
            }))
          )
        )
      : [];

  return { ...data, settlements: [...paid, ...created] };
}

function compareSettlements(a: Settlement, b: Settlement): number {
  if (a.isPaid !== b.isPaid) {
    return a.isPaid ? 1 : -1;
  }
  if (!a.isPaid) {
    return b.amount - a.amount || a.id.localeCompare(b.id);
  }
  return (b.paidAt?.getTime() ?? 0) - (a.paidAt?.getTime() ?? 0);
}

function buildView(data: GroupFinanceData) {
  const names = new Map(data.participants.map((participant) => [participant.id, participant.name]));
  const paid = data.settlements.filter((settlement) => settlement.isPaid);
  const summary = summarizeBalances(calculateBalances(data.participants, data.expenses, paid));

  return {
    settlements: [...data.settlements].sort(compareSettlements).map((settlement) => ({
      id: settlement.id,
      from: {
        id: settlement.fromParticipantId,
        name: names.get(settlement.fromParticipantId) ?? "",
      },
      to: {
        id: settlement.toParticipantId,
        name: names.get(settlement.toParticipantId) ?? "",
      },
      amount: settlement.amount,
      isPaid: settlement.isPaid,
      paidAt: settlement.paidAt,
      createdAt: settlement.createdAt,
    })),
    summary: {
      allSettled: summary.allSettled,
      pendingAmount: summary.pendingAmount,
      pendingCount: data.settlements.length - paid.length,
      paidCount: paid.length,
    },
  };
}

export async function getSettlements(token: string) {
  const group = await findGroupByToken(token);

  return AppDataSource.transaction(async (manager) => {
    await lockGroup(manager, group.id);
    const data = await syncPendingSettlements(manager, group.id);
    return buildView(data);
  });
}

export async function updateSettlement(
  token: string,
  settlementId: string,
  input: UpdateSettlementInput
) {
  const group = await findGroupByToken(token);

  return AppDataSource.transaction(async (manager) => {
    await lockGroup(manager, group.id);

    const settlement = await manager.findOne(Settlement, {
      where: { id: settlementId, groupId: group.id },
    });

    if (!settlement) {
      throw new SettlementNotFoundError(settlementId);
    }

    if (settlement.isPaid !== input.isPaid) {
      settlement.isPaid = input.isPaid;
      settlement.paidAt = input.isPaid ? new Date() : null;
      await manager.save(settlement);
    }

    const data = await syncPendingSettlements(manager, group.id);
    return buildView(data);
  });
}