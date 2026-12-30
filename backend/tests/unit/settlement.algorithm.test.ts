import { describe, expect, it } from "vitest";
import {
  EXACT_SEARCH_LIMIT,
  generateTransfers,
  transfersSettleBalances,
} from "../../src/services/settlement.algorithm";
import { createRandomInt } from "../helpers/random";

const sumOf = (values: number[]): number => values.reduce((sum, value) => sum + value, 0);

const makeEntries = (balances: number[]) =>
  balances.map((amount, index) => ({ participantId: `p${String(index).padStart(2, "0")}`, amount }));

function randomBalances(count: number, randomInt: (min: number, max: number) => number): number[] {
  const values = Array.from({ length: count - 1 }, () => randomInt(-20000, 20000));
  return [...values, -sumOf(values)];
}

function minTransfersBruteForce(balances: number[]): number {
  const debts = balances.filter((value) => value !== 0);

  const search = (start: number): number => {
    let index = start;
    while (index < debts.length && debts[index] === 0) {
      index += 1;
    }
    if (index === debts.length) {
      return 0;
    }

    const current = debts[index] ?? 0;
    let best = Infinity;
    const tried = new Set<number>();

    for (let next = index + 1; next < debts.length; next += 1) {
      const candidate = debts[next] ?? 0;
      if (candidate * current < 0 && !tried.has(candidate)) {
        tried.add(candidate);
        debts[next] = candidate + current;
        best = Math.min(best, 1 + search(index + 1));
        debts[next] = candidate;
      }
    }

    return best;
  };

  return search(0);
}

describe("generateTransfers", () => {
  it("no genera transferencias cuando nadie debe nada", () => {
    expect(generateTransfers(makeEntries([0, 0, 0]))).toEqual([]);
  });

  it("genera una sola transferencia entre un deudor y un acreedor", () => {
    expect(generateTransfers(makeEntries([500, -500]))).toEqual([
      { fromParticipantId: "p01", toParticipantId: "p00", amount: 500 },
    ]);
  });

  it("resuelve el caso Ana, Bruno y Carla en 2 transferencias", () => {
    const transfers = generateTransfers([
      { participantId: "ana", amount: 5000 },
      { participantId: "bruno", amount: -1000 },
      { participantId: "carla", amount: -4000 },
    ]);

    expect(transfers).toHaveLength(2);
    expect(transfers).toEqual(
      expect.arrayContaining([
        { fromParticipantId: "carla", toParticipantId: "ana", amount: 4000 },
        { fromParticipantId: "bruno", toParticipantId: "ana", amount: 1000 },
      ])
    );
  });

  it("encuentra el mínimo donde un algoritmo voraz necesitaría 4 transferencias: [4, -4, 3, 3, -6] en 3", () => {
    expect(generateTransfers(makeEntries([4, -4, 3, 3, -6]))).toHaveLength(3);
  });

  it("es determinista", () => {
    const entries = makeEntries([700, -300, -400, 250, -250]);
    expect(generateTransfers(entries)).toEqual(generateTransfers(entries));
  });

  it("falla si los saldos no suman cero", () => {
    expect(() => generateTransfers(makeEntries([100, -50]))).toThrow();
  });

  it("salda todo y usa el mínimo de transferencias frente a una búsqueda exhaustiva (600 casos)", () => {
    const randomInt = createRandomInt(3);
    const failures: Array<{ balances: number[]; obtained: number; expected: number }> = [];

    for (let iteration = 0; iteration < 600; iteration += 1) {
      const balances = randomBalances(randomInt(2, 9), randomInt);
      const entries = makeEntries(balances);
      const transfers = generateTransfers(entries);
      const expected = minTransfersBruteForce(balances);

      if (!transfersSettleBalances(entries, transfers) || transfers.length !== expected) {
        failures.push({ balances, obtained: transfers.length, expected });
      }
    }

    expect(failures).toEqual([]);
  });

  it("resuelve 18 saldos de forma exacta en menos de 3 segundos", () => {
    const entries = makeEntries(randomBalances(EXACT_SEARCH_LIMIT, createRandomInt(4)));
    const startedAt = Date.now();
    const transfers = generateTransfers(entries);

    expect(Date.now() - startedAt).toBeLessThan(3000);
    expect(transfersSettleBalances(entries, transfers)).toBe(true);
  });

  it("con más de 18 saldos usa la alternativa voraz: salda todo con a lo sumo n-1 transferencias", () => {
    const entries = makeEntries(randomBalances(30, createRandomInt(5)));
    const transfers = generateTransfers(entries);

    expect(transfersSettleBalances(entries, transfers)).toBe(true);
    expect(transfers.length).toBeLessThanOrEqual(29);
  });
});

describe("transfersSettleBalances", () => {
  it("rechaza transferencias con importe cero o negativo", () => {
    const entries = makeEntries([100, -100]);
    expect(
      transfersSettleBalances(entries, [{ fromParticipantId: "p01", toParticipantId: "p00", amount: 0 }])
    ).toBe(false);
  });

  it("rechaza transferencias de una persona a sí misma", () => {
    const entries = makeEntries([100, -100]);
    expect(
      transfersSettleBalances(entries, [{ fromParticipantId: "p01", toParticipantId: "p01", amount: 100 }])
    ).toBe(false);
  });

  it("rechaza un conjunto que deja deudas sin saldar", () => {
    const entries = makeEntries([100, -100]);
    expect(
      transfersSettleBalances(entries, [{ fromParticipantId: "p01", toParticipantId: "p00", amount: 40 }])
    ).toBe(false);
  });
});