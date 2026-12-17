import { Expense } from "../entities/Expense";
import { Participant } from "../entities/Participant";

export interface ParticipantBalance {
  participantId: string;
  name: string;
  paid: number;
  owed: number;
  balance: number;
}

export function calculateBalances(
  participants: Participant[],
  expenses: Expense[]
): ParticipantBalance[] {
  const totals = new Map<string, { paid: number; owed: number }>();

  for (const participant of participants) {
    totals.set(participant.id, { paid: 0, owed: 0 });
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

  return participants.map((participant) => {
    const { paid, owed } = totals.get(participant.id) ?? { paid: 0, owed: 0 };
    return {
      participantId: participant.id,
      name: participant.name,
      paid,
      owed,
      balance: paid - owed,
    };
  });
}