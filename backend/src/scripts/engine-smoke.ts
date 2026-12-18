import { InvalidDistributionError } from "../errors";
import { distributeByPercentage, distributeEqually } from "../services/distribution.service";
import {
  EXACT_SEARCH_LIMIT,
  generateTransfers,
  transfersSettleBalances,
} from "../services/settlement.algorithm";

let checks = 0;
let failures = 0;

function check(name: string, condition: boolean, detail?: unknown): void {
  checks += 1;
  if (!condition) {
    failures += 1;
    console.log(`[FAIL] ${name}`, detail ?? "");
  }
}

function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const random = createRandom(20261217);
const randomInt = (min: number, max: number): number =>
  Math.floor(random() * (max - min + 1)) + min;
const sumOf = (values: number[]): number => values.reduce((sum, value) => sum + value, 0);
const makeIds = (count: number): string[] =>
  Array.from({ length: count }, (_, index) => `p${String(index).padStart(2, "0")}`);

function throwsInvalidDistribution(action: () => unknown): boolean {
  try {
    action();
    return false;
  } catch (error) {
    return error instanceof InvalidDistributionError;
  }
}

function randomBasisPoints(count: number): number[] {
  const cuts = new Set<number>();
  while (cuts.size < count - 1) {
    cuts.add(randomInt(1, 9999));
  }
  const points = [0, ...[...cuts].sort((a, b) => a - b), 10000];
  return points.slice(1).map((value, index) => value - points[index]);
}

function randomBalances(count: number): number[] {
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

    let best = Infinity;
    const tried = new Set<number>();

    for (let next = index + 1; next < debts.length; next += 1) {
      if (debts[next] * debts[index] < 0 && !tried.has(debts[next])) {
        tried.add(debts[next]);
        debts[next] += debts[index];
        best = Math.min(best, 1 + search(index + 1));
        debts[next] -= debts[index];
      }
    }

    return best;
  };

  return search(0);
}

const toEntries = (balances: number[]) =>
  balances.map((amount, index) => ({ participantId: makeIds(balances.length)[index], amount }));

for (let iteration = 0; iteration < 3000; iteration += 1) {
  const total = iteration % 2 === 0 ? randomInt(1, 50) : randomInt(1, 2147483647);
  const count = randomInt(1, 20);
  const amounts = distributeEqually(total, makeIds(count)).map((share) => share.shareAmount);

  check("igualitario: la suma coincide con el importe", sumOf(amounts) === total, { total, count });
  check(
    "igualitario: la diferencia máxima es de 1 centavo",
    Math.max(...amounts) - Math.min(...amounts) <= 1,
    { total, count }
  );
}

for (let iteration = 0; iteration < 3000; iteration += 1) {
  const total = iteration % 2 === 0 ? randomInt(1, 500) : randomInt(1, 2147483647);
  const count = randomInt(1, 12);
  const basisPoints = randomBasisPoints(count);
  const ids = makeIds(count);

  const shares = distributeByPercentage(
    total,
    basisPoints.map((points, index) => ({ participantId: ids[index], percentage: points / 100 }))
  );

  check(
    "porcentajes: la suma coincide con el importe",
    sumOf(shares.map((share) => share.shareAmount)) === total,
    { total, basisPoints }
  );

  const eachWithinOneCent = shares.every((share, index) => {
    const exact = (total * basisPoints[index]) / 10000;
    return Math.abs(share.shareAmount - exact) < 1;
  });
  check("porcentajes: cada parte difiere menos de 1 centavo del valor exacto", eachWithinOneCent, {
    total,
    basisPoints,
  });
}

check(
  "caso conocido: 1 centavo entre 3",
  JSON.stringify(distributeEqually(1, makeIds(3)).map((s) => s.shareAmount)) === "[1,0,0]"
);
check(
  "caso conocido: 10000 entre 3",
  JSON.stringify(distributeEqually(10000, makeIds(3)).map((s) => s.shareAmount)) ===
    "[3334,3333,3333]"
);
check(
  "caso conocido: 10001 con 33,33 / 33,33 / 33,34",
  JSON.stringify(
    distributeByPercentage(10001, [
      { participantId: "p00", percentage: 33.33 },
      { participantId: "p01", percentage: 33.33 },
      { participantId: "p02", percentage: 33.34 },
    ]).map((s) => s.shareAmount)
  ) === "[3333,3333,3335]"
);
check(
  "caso conocido: 50 / 30 / 20 sobre 10000",
  JSON.stringify(
    distributeByPercentage(10000, [
      { participantId: "p00", percentage: 50 },
      { participantId: "p01", percentage: 30 },
      { participantId: "p02", percentage: 20 },
    ]).map((s) => s.shareAmount)
  ) === "[5000,3000,2000]"
);

check(
  "inválido: porcentajes que suman 90",
  throwsInvalidDistribution(() =>
    distributeByPercentage(1000, [
      { participantId: "p00", percentage: 50 },
      { participantId: "p01", percentage: 40 },
    ])
  )
);
check(
  "inválido: 33,33 tres veces",
  throwsInvalidDistribution(() =>
    distributeByPercentage(1000, [
      { participantId: "p00", percentage: 33.33 },
      { participantId: "p01", percentage: 33.33 },
      { participantId: "p02", percentage: 33.33 },
    ])
  )
);
check(
  "inválido: tres decimales",
  throwsInvalidDistribution(() =>
    distributeByPercentage(1000, [
      { participantId: "p00", percentage: 33.333 },
      { participantId: "p01", percentage: 66.667 },
    ])
  )
);
check(
  "inválido: participantes repetidos (igualitario)",
  throwsInvalidDistribution(() => distributeEqually(1000, ["p00", "p00"]))
);
check(
  "inválido: participantes repetidos (porcentajes)",
  throwsInvalidDistribution(() =>
    distributeByPercentage(1000, [
      { participantId: "p00", percentage: 50 },
      { participantId: "p00", percentage: 50 },
    ])
  )
);
check("inválido: lista vacía", throwsInvalidDistribution(() => distributeEqually(1000, [])));

for (let iteration = 0; iteration < 600; iteration += 1) {
  const count = randomInt(2, 9);
  const balances = randomBalances(count);
  const entries = toEntries(balances);
  const transfers = generateTransfers(entries);

  check("liquidación: salda todas las deudas", transfersSettleBalances(entries, transfers), balances);
  check(
    "liquidación: cantidad mínima (contra búsqueda exhaustiva)",
    transfers.length === minTransfersBruteForce(balances),
    { balances, obtained: transfers.length, expected: minTransfersBruteForce(balances) }
  );
}

const knownCase = toEntries([4, -4, 3, 3, -6]);
check(
  "caso conocido: [4, -4, 3, 3, -6] se resuelve en 3 transferencias",
  generateTransfers(knownCase).length === 3,
  generateTransfers(knownCase)
);
check("sin saldos: no hay transferencias", generateTransfers(toEntries([0, 0, 0])).length === 0);

const exactBalances = randomBalances(EXACT_SEARCH_LIMIT);
const exactEntries = toEntries(exactBalances);
const exactStart = Date.now();
const exactTransfers = generateTransfers(exactEntries);
const exactElapsed = Date.now() - exactStart;
check("búsqueda exacta con 18 saldos: salda todo", transfersSettleBalances(exactEntries, exactTransfers));
check("búsqueda exacta con 18 saldos: tarda menos de 3 segundos", exactElapsed < 3000, exactElapsed);
console.log(`Búsqueda exacta con ${EXACT_SEARCH_LIMIT} saldos: ${exactElapsed} ms`);

const fallbackBalances = randomBalances(30);
const fallbackEntries = toEntries(fallbackBalances);
const fallbackTransfers = generateTransfers(fallbackEntries);
check("algoritmo voraz con 30 saldos: salda todo", transfersSettleBalances(fallbackEntries, fallbackTransfers));
check("algoritmo voraz con 30 saldos: a lo sumo n-1 transferencias", fallbackTransfers.length <= 29, fallbackTransfers.length);

console.log(`\n${checks - failures}/${checks} verificaciones correctas`);
process.exitCode = failures === 0 ? 0 : 1;