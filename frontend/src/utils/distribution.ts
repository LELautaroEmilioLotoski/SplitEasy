export interface ShareResult {
  participantId: string;
  shareAmount: number;
}

export interface BasisPointsEntry {
  participantId: string;
  basisPoints: number;
}

const TOTAL_BASIS_POINTS = 10000;

function compareIds(a: string, b: string): number {
  if (a < b) {
    return -1;
  }
  return a > b ? 1 : 0;
}

export function distributeEqually(totalCents: number, participantIds: string[]): ShareResult[] {
  const sorted = [...participantIds].sort();
  const base = Math.floor(totalCents / sorted.length);
  const remainder = totalCents - base * sorted.length;

  return sorted.map((participantId, index) => ({
    participantId,
    shareAmount: base + (index < remainder ? 1 : 0),
  }));
}

export function distributeByBasisPoints(
  totalCents: number,
  entries: BasisPointsEntry[]
): ShareResult[] {
  const parts = entries.map((entry) => {
    const numerator = totalCents * entry.basisPoints;
    return {
      participantId: entry.participantId,
      floor: Math.floor(numerator / TOTAL_BASIS_POINTS),
      remainder: numerator % TOTAL_BASIS_POINTS,
    };
  });

  const leftover = totalCents - parts.reduce((sum, part) => sum + part.floor, 0);

  const ranking = [...parts].sort(
    (a, b) => b.remainder - a.remainder || compareIds(a.participantId, b.participantId)
  );
  const receivesExtra = new Set(ranking.slice(0, leftover).map((part) => part.participantId));

  return parts.map((part) => ({
    participantId: part.participantId,
    shareAmount: part.floor + (receivesExtra.has(part.participantId) ? 1 : 0),
  }));
}