import { Expense } from "../entities/Expense";
import { Participant } from "../entities/Participant";

export const toParticipantResponse = (participant: Participant) => ({
  id: participant.id,
  name: participant.name,
  isActive: participant.isActive,
  createdAt: participant.createdAt,
});

export const toExpenseResponse = (expense: Expense) => ({
  id: expense.id,
  description: expense.description,
  amount: expense.amount,
  category: expense.category,
  expenseDate: expense.expenseDate,
  createdAt: expense.createdAt,
  updatedAt: expense.updatedAt,
  payer: { id: expense.payer.id, name: expense.payer.name },
  shares: [...expense.shares]
    .sort((a, b) => a.participant.name.localeCompare(b.participant.name))
    .map((share) => ({
      participantId: share.participantId,
      name: share.participant.name,
      percentage: share.percentage,
      shareAmount: share.shareAmount,
    })),
});