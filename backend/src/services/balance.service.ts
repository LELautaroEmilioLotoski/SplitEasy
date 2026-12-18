import { Expense } from "../entities/Expense";
import { Participant } from "../entities/Participant";

export type BalanceStatus = "creditor" | "debtor" | "even";

export interface PaidTransfer {
  fromParticipantId: string;
  toParticipantId: string;
  amount: number;
}

export interface ParticipantBalance {
  participantId: string;
  name: string;
  paid: number;
  owed: number;
  balance: number;
  settledOut: number;
  settledIn: number;
  remaining: number;
  status: BalanceStatus;
}

export function assertBalancesSumToZero(balances: ParticipantBalance[]): void {
  const balanceSum = balances.reduce((sum, item) => sum + item.balance, 0);
  const remainingSum = balances.reduce((sum, item) => sum + item.remaining, 0);

  if (balanceSum !== 0 || remainingSum !== 0) {
    throw new Error(
      `Los balances no suman cero (balance: ${balanceSum}, pendiente: ${remainingSum})`
    );
  }
}

export function calculateBalances(
  participants: Participant[],
  expenses: Expense[],
  paidTransfers: PaidTransfer[] = []
): ParticipantBalance[] {
  const totals = new Map<
    string,
    { paid: number; owed: number; settledOut: number; settledIn: number }
  >();

  for (const participant of participants) {
    totals.set(participant.id, { paid: 0, owed: 0, settledOut: 0, settledIn: 0 });
  }

  for (const expense of expenses) {
    const payer = totals.get(expense.payerId);
    if (payer) {
      payer.paid += expense.amount;
    }
    for (const share of expense.shares) {
      const entry = totals.get(share.participantId);
      if (entry) {
        entry.owed += share.shareAmount;
      }
    }
  }

  for (const transfer of paidTransfers) {
    const sender = totals.get(transfer.fromParticipantId);
    if (sender) {
      sender.settledOut += transfer.amount;
    }
    const receiver = totals.get(transfer.toParticipantId);
    if (receiver) {
      receiver.settledIn += transfer.amount;
    }
  }

  const balances = participants.map((participant) => {
    const totalsOfParticipant = totals.get(participant.id) ?? {
      paid: 0,
      owed: 0,
      settledOut: 0,
      settledIn: 0,
    };
    const { paid, owed, settledOut, settledIn } = totalsOfParticipant;
    const balance = paid - owed;
    const remaining = balance + settledOut - settledIn;

    let status: BalanceStatus = "even";
    if (remaining > 0) {
      status = "creditor";
    } else if (remaining < 0) {
      status = "debtor";
    }

    return {
      participantId: participant.id,
      name: participant.name,
      paid,
      owed,
      balance,
      settledOut,
      settledIn,
      remaining,
      status,
    };
  });

  assertBalancesSumToZero(balances);

  return balances;
}

export function summarizeBalances(balances: ParticipantBalance[]) {
  const pendingAmount = balances.reduce(
    (sum, item) => sum + (item.remaining > 0 ? item.remaining : 0),
    0
  );

  return { allSettled: pendingAmount === 0, pendingAmount };
}