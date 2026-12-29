export interface Participant {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
}

export interface Group {
  name: string;
  description: string | null;
  shareToken: string;
  createdAt: string;
}

export interface CreateGroupInput {
  name: string;
  description?: string;
  participants?: string[];
}

export interface CreateGroupResponse {
  group: Group;
  participants: Participant[];
  shareUrl: string;
}

export type BalanceStatus = "creditor" | "debtor" | "even";

export interface Balance {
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

export interface ExpenseShare {
  participantId: string;
  name: string;
  percentage: number | null;
  shareAmount: number;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  expenseDate: string;
  createdAt: string;
  updatedAt: string;
  payer: { id: string; name: string };
  shares: ExpenseShare[];
}

export interface SettlementStatus {
  allSettled: boolean;
  pendingAmount: number;
}

export interface GroupDetail {
  group: Group & { updatedAt: string };
  participants: Participant[];
  expenses: Expense[];
  balances: Balance[];
  totalSpent: number;
  settlementStatus: SettlementStatus;
}

export interface ParticipantResponse {
  participant: Participant;
}

export interface UpdateParticipantInput {
  name?: string;
  isActive?: boolean;
}