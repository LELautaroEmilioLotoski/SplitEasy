export interface SettlementParty {
  id: string;
  name: string;
}

export interface Settlement {
  id: string;
  from: SettlementParty;
  to: SettlementParty;
  amount: number;
  isPaid: boolean;
  paidAt: string | null;
  createdAt: string;
}

export interface SettlementsSummary {
  allSettled: boolean;
  pendingAmount: number;
  pendingCount: number;
  paidCount: number;
}

export interface SettlementsView {
  settlements: Settlement[];
  summary: SettlementsSummary;
}