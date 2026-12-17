import { InvalidDistributionError } from "../errors";

export interface ShareInput {
  participantId: string;
  percentage: number;
}

export interface ShareResult {
  participantId: string;
  percentage: number | null;
  shareAmount: number;
}

const TOTAL_BASIS_POINTS = 10000;

function assertNoDuplicates(participantIds: string[]): void {
  if (new Set(participantIds).size !== participantIds.length) {
    throw new InvalidDistributionError("Hay participantes repetidos en la distribución");
  }
}

function assertTotal(results: ShareResult[], totalCents: number): ShareResult[] {
  const sum = results.reduce((accumulator, result) => accumulator + result.shareAmount, 0);
  if (sum !== totalCents) {
    throw new Error(`La distribución (${sum}) no coincide con el importe (${totalCents})`);
  }
  return results;
}

export function distributeEqually(totalCents: number, participantIds: string[]): ShareResult[] {
  if (participantIds.length === 0) {
    throw new InvalidDistributionError("Debe haber al menos un participante");
  }
  assertNoDuplicates(participantIds);

  const sorted = [...participantIds].sort();
  const base = Math.floor(totalCents / sorted.length);
  const remainder = totalCents - base * sorted.length;

  const results = sorted.map((participantId, index) => ({
    participantId,
    percentage: null,
    shareAmount: base + (index < remainder ? 1 : 0),
  }));

  return assertTotal(results, totalCents);
}

export function distributeByPercentage(totalCents: number, entries: ShareInput[]): ShareResult[] {
  if (entries.length === 0) {
    throw new InvalidDistributionError("Debe haber al menos un participante");
  }
  assertNoDuplicates(entries.map((entry) => entry.participantId));

  const weighted = entries.map((entry) => {
    const basisPoints = Math.round(entry.percentage * 100);
    const hasValidDecimals = Math.abs(entry.percentage * 100 - basisPoints) < 1e-6;

    if (!hasValidDecimals || basisPoints <= 0 || basisPoints > TOTAL_BASIS_POINTS) {
      throw new InvalidDistributionError(
        "Los porcentajes deben ser mayores a 0 y tener hasta 2 decimales",
        { participantId: entry.participantId }
      );
    }

    return { participantId: entry.participantId, percentage: entry.percentage, basisPoints };
  });

  const totalBasisPoints = weighted.reduce((accumulator, entry) => accumulator + entry.basisPoints, 0);
  if (totalBasisPoints !== TOTAL_BASIS_POINTS) {
    throw new InvalidDistributionError("Los porcentajes deben sumar 100", {
      sum: totalBasisPoints / 100,
    });
  }

  const parts = weighted.map((entry) => {
    const numerator = totalCents * entry.basisPoints;
    return {
      ...entry,
      floor: Math.floor(numerator / TOTAL_BASIS_POINTS),
      remainder: numerator % TOTAL_BASIS_POINTS,
    };
  });

  const leftover = totalCents - parts.reduce((accumulator, part) => accumulator + part.floor, 0);

  const ranking = [...parts].sort((a, b) => {
    if (b.remainder !== a.remainder) {
      return b.remainder - a.remainder;
    }
    return a.participantId < b.participantId ? -1 : 1;
  });
  const receivesExtra = new Set(ranking.slice(0, leftover).map((part) => part.participantId));

  const results = parts.map((part) => ({
    participantId: part.participantId,
    percentage: part.percentage,
    shareAmount: part.floor + (receivesExtra.has(part.participantId) ? 1 : 0),
  }));

  return assertTotal(results, totalCents);
}