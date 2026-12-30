import { describe, expect, it } from "vitest";
import type { Expense } from "../../src/entities/Expense";
import type { Participant } from "../../src/entities/Participant";
import { calculateBalances, summarizeBalances } from "../../src/services/balance.service";

const participant = (id: string, name: string) => ({ id, name }) as unknown as Participant;

const expense = (payerId: string, amount: number, shares: Array<[string, number]>) =>
  ({
    payerId,
    amount,
    shares: shares.map(([participantId, shareAmount]) => ({ participantId, shareAmount })),
  }) as unknown as Expense;

const participants = [participant("ana", "Ana"), participant("bruno", "Bruno"), participant("carla", "Carla")];

const expenses = [
  expense("ana", 9000, [["ana", 3000], ["bruno", 3000], ["carla", 3000]]),
  expense("bruno", 3000, [["ana", 1000], ["bruno", 1000], ["carla", 1000]]),
];

const byId = (balances: ReturnType<typeof calculateBalances>) =>
  Object.fromEntries(balances.map((balance) => [balance.participantId, balance]));

describe("calculateBalances", () => {
  it("calcula lo pagado, lo que corresponde y el saldo de cada participante", () => {
    const balances = byId(calculateBalances(participants, expenses));

    expect(balances.ana).toMatchObject({ paid: 9000, owed: 4000, balance: 5000, remaining: 5000, status: "creditor" });
    expect(balances.bruno).toMatchObject({ paid: 3000, owed: 4000, balance: -1000, remaining: -1000, status: "debtor" });
    expect(balances.carla).toMatchObject({ paid: 0, owed: 4000, balance: -4000, remaining: -4000, status: "debtor" });
  });

  it("la suma de los saldos es cero", () => {
    const balances = calculateBalances(participants, expenses);
    expect(balances.reduce((sum, balance) => sum + balance.balance, 0)).toBe(0);
    expect(balances.reduce((sum, balance) => sum + balance.remaining, 0)).toBe(0);
  });

  it("descuenta los pagos confirmados del saldo pendiente sin tocar el saldo de los gastos", () => {
    const balances = byId(
      calculateBalances(participants, expenses, [
        { fromParticipantId: "carla", toParticipantId: "ana", amount: 4000 },
      ])
    );

    expect(balances.carla).toMatchObject({ balance: -4000, settledOut: 4000, remaining: 0, status: "even" });
    expect(balances.ana).toMatchObject({ balance: 5000, settledIn: 4000, remaining: 1000, status: "creditor" });
  });

  it("detecta el pago de más: quien pagó de más pasa a ser acreedor", () => {
    const balances = byId(
      calculateBalances(participants, expenses, [
        { fromParticipantId: "carla", toParticipantId: "ana", amount: 5000 },
      ])
    );

    expect(balances.carla).toMatchObject({ remaining: 1000, status: "creditor" });
    expect(balances.ana).toMatchObject({ remaining: 0, status: "even" });
  });

  it("deja a todos en cero cuando no hay gastos", () => {
    const balances = calculateBalances(participants, []);
    expect(balances.every((balance) => balance.remaining === 0 && balance.status === "even")).toBe(true);
  });

  it("falla si un gasto involucra a alguien que no está en el grupo", () => {
    const inconsistent = [expense("ana", 1000, [["ana", 500], ["fantasma", 500]])];
    expect(() => calculateBalances(participants, inconsistent)).toThrow();
  });
});

describe("summarizeBalances", () => {
  it("informa cuánto falta transferir y que no está todo saldado", () => {
    expect(summarizeBalances(calculateBalances(participants, expenses))).toEqual({
      allSettled: false,
      pendingAmount: 5000,
    });
  });

  it("informa todo saldado cuando no queda nada pendiente", () => {
    const balances = calculateBalances(participants, expenses, [
      { fromParticipantId: "carla", toParticipantId: "ana", amount: 4000 },
      { fromParticipantId: "bruno", toParticipantId: "ana", amount: 1000 },
    ]);

    expect(summarizeBalances(balances)).toEqual({ allSettled: true, pendingAmount: 0 });
  });
});