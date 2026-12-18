export interface BalanceEntry {
  participantId: string;
  amount: number;
}

export interface Transfer {
  fromParticipantId: string;
  toParticipantId: string;
  amount: number;
}

export const EXACT_SEARCH_LIMIT = 18;

const compareIds = (a: string, b: string): number => {
  if (a < b) {
    return -1;
  }
  return a > b ? 1 : 0;
};

export function transfersSettleBalances(entries: BalanceEntry[], transfers: Transfer[]): boolean {
  const balances = new Map(entries.map((entry) => [entry.participantId, entry.amount]));

  for (const transfer of transfers) {
    if (transfer.amount <= 0 || transfer.fromParticipantId === transfer.toParticipantId) {
      return false;
    }
    balances.set(
      transfer.fromParticipantId,
      (balances.get(transfer.fromParticipantId) ?? 0) + transfer.amount
    );
    balances.set(
      transfer.toParticipantId,
      (balances.get(transfer.toParticipantId) ?? 0) - transfer.amount
    );
  }

  return [...balances.values()].every((value) => value === 0);
}

function partitionIntoMaxZeroSumGroups(entries: BalanceEntry[]): BalanceEntry[][] {
  const count = entries.length;
  const size = 1 << count;
  const sums = new Float64Array(size);
  const best = new Int8Array(size);
  const choice = new Int8Array(size);

  for (let mask = 1; mask < size; mask += 1) {
    const lowestBit = mask & -mask;
    sums[mask] = sums[mask ^ lowestBit] + entries[31 - Math.clz32(lowestBit)].amount;

    let bestValue = -1;
    let bestIndex = -1;
    for (let index = 0; index < count; index += 1) {
      if ((mask & (1 << index)) !== 0) {
        const candidate = best[mask ^ (1 << index)];
        if (candidate > bestValue) {
          bestValue = candidate;
          bestIndex = index;
        }
      }
    }

    best[mask] = bestValue + (sums[mask] === 0 ? 1 : 0);
    choice[mask] = bestIndex;
  }

  const order: number[] = [];
  for (let mask = size - 1; mask !== 0; mask ^= 1 << choice[mask]) {
    order.push(choice[mask]);
  }
  order.reverse();

  const groups: BalanceEntry[][] = [];
  let current: BalanceEntry[] = [];
  let runningSum = 0;

  for (const index of order) {
    current.push(entries[index]);
    runningSum += entries[index].amount;
    if (runningSum === 0) {
      groups.push(current);
      current = [];
    }
  }

  return groups;
}

function settleGroup(group: BalanceEntry[]): Transfer[] {
  const debtors = group
    .filter((entry) => entry.amount < 0)
    .map((entry) => ({ participantId: entry.participantId, amount: -entry.amount }));
  const creditors = group
    .filter((entry) => entry.amount > 0)
    .map((entry) => ({ participantId: entry.participantId, amount: entry.amount }));

  const byAmountDesc = (
    a: { participantId: string; amount: number },
    b: { participantId: string; amount: number }
  ): number => b.amount - a.amount || compareIds(a.participantId, b.participantId);

  const transfers: Transfer[] = [];

  while (debtors.length > 0 && creditors.length > 0) {
    debtors.sort(byAmountDesc);
    creditors.sort(byAmountDesc);

    const debtor = debtors[0];
    const creditor = creditors[0];
    const amount = Math.min(debtor.amount, creditor.amount);

    transfers.push({
      fromParticipantId: debtor.participantId,
      toParticipantId: creditor.participantId,
      amount,
    });

    debtor.amount -= amount;
    creditor.amount -= amount;

    if (debtor.amount === 0) {
      debtors.shift();
    }
    if (creditor.amount === 0) {
      creditors.shift();
    }
  }

  return transfers;
}

export function generateTransfers(entries: BalanceEntry[]): Transfer[] {
  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);
  if (total !== 0) {
    throw new Error(`Los saldos a liquidar no suman cero (${total})`);
  }

  const nonZero = entries
    .filter((entry) => entry.amount !== 0)
    .sort((a, b) => compareIds(a.participantId, b.participantId));

  if (nonZero.length === 0) {
    return [];
  }

  const groups =
    nonZero.length <= EXACT_SEARCH_LIMIT ? partitionIntoMaxZeroSumGroups(nonZero) : [nonZero];

  const transfers = groups.flatMap(settleGroup);

  if (!transfersSettleBalances(entries, transfers)) {
    throw new Error("Las transferencias generadas no saldan todas las deudas");
  }

  return transfers;
}