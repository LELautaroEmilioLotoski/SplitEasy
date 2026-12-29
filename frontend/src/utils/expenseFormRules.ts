import type { CreateExpenseInput } from "../types/expense";
import { distributeByBasisPoints, distributeEqually } from "./distribution";
import { formatBasisPoints } from "./format";

export type DistributionMode = "equal" | "percentage";

export const EXPENSE_DESCRIPTION_MAX = 200;
export const MAX_AMOUNT_CENTS = 2147483647;
const TOTAL_BASIS_POINTS = 10000;

const AMOUNT_WITH_COMMA = /^(\d{1,3}(\.\d{3})+|\d+),\d{1,2}$/;
const AMOUNT_THOUSANDS_ONLY = /^\d{1,3}(\.\d{3})+$/;
const AMOUNT_PLAIN = /^\d+(\.\d{1,2})?$/;
const PERCENTAGE_PATTERN = /^(\d+)(?:[.,](\d{1,2}))?$/;

export interface ExpenseFormValues {
  description: string;
  amount: string;
  expenseDate: string;
  payerId: string;
  mode: DistributionMode;
  selectedIds: string[];
  percentages: Record<string, string>;
}

export interface ExpenseFormErrors {
  description?: string;
  amount?: string;
  expenseDate?: string;
  payerId?: string;
  participants?: string;
  percentages?: string;
}

export interface ExpenseFormValidation {
  errors: ExpenseFormErrors;
  percentageErrors: Record<string, string>;
  payload: CreateExpenseInput | null;
}

export interface PreviewRow {
  participantId: string;
  amount: number;
  percentage: number | null;
}

export type DistributionPreview =
  | { status: "ready"; rows: PreviewRow[]; total: number; roundingApplied: boolean }
  | { status: "incomplete"; message: string };

function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function parseAmountToCents(raw: string): number | null {
  const value = raw.trim().replace(/\s/g, "");
  let normalized: string;

  if (AMOUNT_WITH_COMMA.test(value)) {
    normalized = value.replace(/\./g, "").replace(",", ".");
  } else if (AMOUNT_THOUSANDS_ONLY.test(value)) {
    normalized = value.replace(/\./g, "");
  } else if (AMOUNT_PLAIN.test(value)) {
    normalized = value;
  } else {
    return null;
  }

  const [whole = "0", fraction = ""] = normalized.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

export function parsePercentageToBasisPoints(raw: string): number | null {
  const match = PERCENTAGE_PATTERN.exec(raw.trim().replace(/\s*%$/, ""));

  if (!match) {
    return null;
  }

  const whole = match[1] ?? "0";
  const fraction = match[2] ?? "";
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

export function splitBasisPointsEvenly(count: number): number[] {
  if (count <= 0) {
    return [];
  }

  const base = Math.floor(TOTAL_BASIS_POINTS / count);
  const remainder = TOTAL_BASIS_POINTS - base * count;
  return Array.from({ length: count }, (_, index) => base + (index < remainder ? 1 : 0));
}

export function summarizePercentages(selectedIds: string[], percentages: Record<string, string>) {
  let totalBasisPoints = 0;
  let incomplete = false;

  for (const id of selectedIds) {
    const basisPoints = parsePercentageToBasisPoints(percentages[id] ?? "");

    if (basisPoints === null || basisPoints <= 0 || basisPoints > TOTAL_BASIS_POINTS) {
      incomplete = true;
    } else {
      totalBasisPoints += basisPoints;
    }
  }

  return { totalBasisPoints, incomplete };
}

export function validateExpenseForm(values: ExpenseFormValues): ExpenseFormValidation {
  const errors: ExpenseFormErrors = {};
  const percentageErrors: Record<string, string> = {};

  const description = values.description.trim();
  if (!description) {
    errors.description = "La descripción es obligatoria";
  } else if (description.length > EXPENSE_DESCRIPTION_MAX) {
    errors.description = `La descripción no puede superar los ${EXPENSE_DESCRIPTION_MAX} caracteres`;
  }

  const cents = parseAmountToCents(values.amount);
  if (!values.amount.trim()) {
    errors.amount = "El importe es obligatorio";
  } else if (cents === null) {
    errors.amount = "Ingresá un importe válido. Ej.: 1500 o 1500,50";
  } else if (cents <= 0) {
    errors.amount = "El importe debe ser mayor a 0";
  } else if (cents > MAX_AMOUNT_CENTS) {
    errors.amount = "El importe supera el máximo permitido";
  }

  if (!isRealDate(values.expenseDate)) {
    errors.expenseDate = "Elegí una fecha válida";
  }

  if (!values.payerId) {
    errors.payerId = "Elegí quién pagó";
  }

  if (values.selectedIds.length === 0) {
    errors.participants = "Elegí al menos un participante";
  }

  const percentageShares: Array<{ participantId: string; percentage: number }> = [];

  if (values.mode === "percentage" && values.selectedIds.length > 0) {
    let totalBasisPoints = 0;

    for (const id of values.selectedIds) {
      const raw = values.percentages[id] ?? "";
      const basisPoints = parsePercentageToBasisPoints(raw);

      if (!raw.trim()) {
        percentageErrors[id] = "Completá el porcentaje";
      } else if (basisPoints === null) {
        percentageErrors[id] = "Usá hasta 2 decimales. Ej.: 33,33";
      } else if (basisPoints <= 0 || basisPoints > TOTAL_BASIS_POINTS) {
        percentageErrors[id] = "Tiene que ser mayor a 0 y hasta 100";
      } else {
        totalBasisPoints += basisPoints;
        percentageShares.push({ participantId: id, percentage: basisPoints / 100 });
      }
    }

    if (Object.keys(percentageErrors).length === 0 && totalBasisPoints !== TOTAL_BASIS_POINTS) {
      errors.percentages = `Los porcentajes suman ${formatBasisPoints(totalBasisPoints)} %. Tienen que sumar 100 %`;
    }
  }

  const hasErrors = Object.values(errors).some(Boolean) || Object.keys(percentageErrors).length > 0;

  if (hasErrors || cents === null) {
    return { errors, percentageErrors, payload: null };
  }

  return {
    errors,
    percentageErrors,
    payload: {
      description,
      amount: cents,
      payerId: values.payerId,
      expenseDate: values.expenseDate,
      distribution:
        values.mode === "equal"
          ? { type: "equal", participantIds: values.selectedIds }
          : { type: "percentage", shares: percentageShares },
    },
  };
}

export function buildDistributionPreview(values: ExpenseFormValues): DistributionPreview {
  const cents = parseAmountToCents(values.amount);

  if (cents === null || cents <= 0 || cents > MAX_AMOUNT_CENTS) {
    return { status: "incomplete", message: "Ingresá un importe válido para ver el reparto." };
  }

  if (values.selectedIds.length === 0) {
    return { status: "incomplete", message: "Elegí al menos un participante para ver el reparto." };
  }

  if (values.mode === "equal") {
    const shares = distributeEqually(cents, values.selectedIds);
    const amounts = new Map(shares.map((share) => [share.participantId, share.shareAmount]));

    return {
      status: "ready",
      total: cents,
      roundingApplied: cents % values.selectedIds.length !== 0,
      rows: values.selectedIds.map((id) => ({
        participantId: id,
        amount: amounts.get(id) ?? 0,
        percentage: null,
      })),
    };
  }

  const summary = summarizePercentages(values.selectedIds, values.percentages);

  if (summary.incomplete) {
    return { status: "incomplete", message: "Completá todos los porcentajes para ver el reparto." };
  }

  if (summary.totalBasisPoints !== TOTAL_BASIS_POINTS) {
    return {
      status: "incomplete",
      message: `Los porcentajes suman ${formatBasisPoints(summary.totalBasisPoints)} %. Tienen que sumar 100 %.`,
    };
  }

  const entries = values.selectedIds.map((id) => ({
    participantId: id,
    basisPoints: parsePercentageToBasisPoints(values.percentages[id] ?? "") ?? 0,
  }));

  const amounts = new Map(
    distributeByBasisPoints(cents, entries).map((share) => [share.participantId, share.shareAmount])
  );

  return {
    status: "ready",
    total: cents,
    roundingApplied: entries.some((entry) => (cents * entry.basisPoints) % TOTAL_BASIS_POINTS !== 0),
    rows: entries.map((entry) => ({
      participantId: entry.participantId,
      amount: amounts.get(entry.participantId) ?? 0,
      percentage: entry.basisPoints / 100,
    })),
  };
}