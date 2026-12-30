import { describe, expect, it } from "vitest";
import { InvalidDistributionError } from "../../src/errors";
import { distributeByPercentage, distributeEqually } from "../../src/services/distribution.service";
import { captureError } from "../helpers/capture";
import { createRandomInt } from "../helpers/random";

const sumOf = (values: number[]): number => values.reduce((sum, value) => sum + value, 0);

const makeIds = (count: number): string[] =>
  Array.from({ length: count }, (_, index) => `p${String(index).padStart(2, "0")}`);

const amountsOf = (shares: Array<{ shareAmount: number }>): number[] =>
  shares.map((share) => share.shareAmount);

function randomBasisPoints(count: number, randomInt: (min: number, max: number) => number): number[] {
  const cuts = new Set<number>();
  while (cuts.size < count - 1) {
    cuts.add(randomInt(1, 9999));
  }
  const points = [0, ...[...cuts].sort((a, b) => a - b), 10000];
  return points.slice(1).map((value, index) => value - (points[index] ?? 0));
}

function expectInvalidDistribution(action: () => unknown): void {
  const error = captureError(action);
  expect(error).toBeInstanceOf(InvalidDistributionError);
  expect((error as InvalidDistributionError).code).toBe("INVALID_DISTRIBUTION");
}

describe("distributeEqually", () => {
  it("reparte 1 centavo entre 3 como 1, 0 y 0", () => {
    expect(amountsOf(distributeEqually(1, makeIds(3)))).toEqual([1, 0, 0]);
  });

  it("reparte 10000 entre 3 como 3334, 3333 y 3333", () => {
    expect(amountsOf(distributeEqually(10000, makeIds(3)))).toEqual([3334, 3333, 3333]);
  });

  it("no genera diferencias cuando la división es exacta", () => {
    expect(amountsOf(distributeEqually(9000, makeIds(3)))).toEqual([3000, 3000, 3000]);
  });

  it("asigna los centavos sobrantes según el identificador, sin importar el orden de entrada", () => {
    const shares = distributeEqually(10000, ["b", "a", "c"]);
    const byId = Object.fromEntries(shares.map((share) => [share.participantId, share.shareAmount]));
    expect(byId).toEqual({ a: 3334, b: 3333, c: 3333 });
  });

  it("la suma coincide con el importe y la diferencia máxima es de 1 centavo (3000 casos)", () => {
    const randomInt = createRandomInt(1);
    const failures: Array<{ total: number; count: number }> = [];

    for (let iteration = 0; iteration < 3000; iteration += 1) {
      const total = iteration % 2 === 0 ? randomInt(1, 50) : randomInt(1, 2147483647);
      const count = randomInt(1, 20);
      const amounts = amountsOf(distributeEqually(total, makeIds(count)));

      if (sumOf(amounts) !== total || Math.max(...amounts) - Math.min(...amounts) > 1) {
        failures.push({ total, count });
      }
    }

    expect(failures).toEqual([]);
  });

  it("rechaza una lista vacía", () => {
    expectInvalidDistribution(() => distributeEqually(1000, []));
  });

  it("rechaza participantes repetidos", () => {
    expectInvalidDistribution(() => distributeEqually(1000, ["p00", "p00"]));
  });
});

describe("distributeByPercentage", () => {
  it("reparte 50 / 30 / 20 sobre 10000", () => {
    const shares = distributeByPercentage(10000, [
      { participantId: "p00", percentage: 50 },
      { participantId: "p01", percentage: 30 },
      { participantId: "p02", percentage: 20 },
    ]);
    expect(amountsOf(shares)).toEqual([5000, 3000, 2000]);
  });

  it("resuelve el redondeo de 33,33 / 33,33 / 33,34 sobre 10001", () => {
    const shares = distributeByPercentage(10001, [
      { participantId: "p00", percentage: 33.33 },
      { participantId: "p01", percentage: 33.33 },
      { participantId: "p02", percentage: 33.34 },
    ]);
    expect(amountsOf(shares)).toEqual([3333, 3333, 3335]);
  });

  it("devuelve el porcentaje original en cada participación", () => {
    const shares = distributeByPercentage(1000, [
      { participantId: "p00", percentage: 60 },
      { participantId: "p01", percentage: 40 },
    ]);
    expect(shares.map((share) => share.percentage)).toEqual([60, 40]);
  });

  it("la suma coincide con el importe y cada parte difiere menos de 1 centavo del valor exacto (3000 casos)", () => {
    const randomInt = createRandomInt(2);
    const failures: Array<{ total: number; basisPoints: number[] }> = [];

    for (let iteration = 0; iteration < 3000; iteration += 1) {
      const total = iteration % 2 === 0 ? randomInt(1, 500) : randomInt(1, 2147483647);
      const count = randomInt(1, 12);
      const basisPoints = randomBasisPoints(count, randomInt);
      const ids = makeIds(count);

      const shares = distributeByPercentage(
        total,
        basisPoints.map((points, index) => ({
          participantId: ids[index] ?? "",
          percentage: points / 100,
        }))
      );

      const closeToExact = shares.every(
        (share, index) => Math.abs(share.shareAmount - (total * (basisPoints[index] ?? 0)) / 10000) < 1
      );

      if (sumOf(amountsOf(shares)) !== total || !closeToExact) {
        failures.push({ total, basisPoints });
      }
    }

    expect(failures).toEqual([]);
  });

  const invalidCases = [
    {
      name: "porcentajes que suman 90",
      entries: [
        { participantId: "p00", percentage: 50 },
        { participantId: "p01", percentage: 40 },
      ],
    },
    {
      name: "porcentajes que suman 110",
      entries: [
        { participantId: "p00", percentage: 60 },
        { participantId: "p01", percentage: 50 },
      ],
    },
    {
      name: "33,33 tres veces (suman 99,99)",
      entries: [
        { participantId: "p00", percentage: 33.33 },
        { participantId: "p01", percentage: 33.33 },
        { participantId: "p02", percentage: 33.33 },
      ],
    },
    {
      name: "porcentajes con tres decimales",
      entries: [
        { participantId: "p00", percentage: 33.333 },
        { participantId: "p01", percentage: 66.667 },
      ],
    },
    {
      name: "un porcentaje en 0",
      entries: [
        { participantId: "p00", percentage: 0 },
        { participantId: "p01", percentage: 100 },
      ],
    },
    {
      name: "participantes repetidos",
      entries: [
        { participantId: "p00", percentage: 50 },
        { participantId: "p00", percentage: 50 },
      ],
    },
    { name: "una lista vacía", entries: [] },
  ];

  it.each(invalidCases)("rechaza $name", ({ entries }) => {
    expectInvalidDistribution(() => distributeByPercentage(1000, entries));
  });
});