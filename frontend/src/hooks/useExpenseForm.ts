import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../services/ApiError";
import { createExpense } from "../services/expenseService";
import type { Participant } from "../types/group";
import { formatBasisPoints, getTodayIsoDate } from "../utils/format";
import { splitBasisPointsEvenly, validateExpenseForm } from "../utils/expenseFormRules";
import type { DistributionMode, ExpenseFormErrors, ExpenseFormValues } from "../utils/expenseFormRules";

type TextField = "description" | "amount" | "expenseDate" | "payerId";

function buildEvenPercentages(ids: string[]): Record<string, string> {
  const shares = splitBasisPointsEvenly(ids.length);
  return Object.fromEntries(ids.map((id, index) => [id, formatBasisPoints(shares[index] ?? 0)]));
}

function describeApiError(error: ApiError): string {
  if (error.code === "PARTICIPANT_INACTIVE" || error.code === "PARTICIPANT_NOT_IN_GROUP") {
    return `${error.message}. Recargá la página para ver los participantes actualizados.`;
  }
  return error.message;
}

export function useExpenseForm(token: string, participants: Participant[]) {
  const navigate = useNavigate();
  const [values, setValues] = useState<ExpenseFormValues>(() => ({
    description: "",
    amount: "",
    expenseDate: getTodayIsoDate(),
    payerId: "",
    mode: "equal",
    selectedIds: participants.map((participant) => participant.id),
    percentages: {},
  }));
  const [errors, setErrors] = useState<ExpenseFormErrors>({});
  const [percentageErrors, setPercentageErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const clearSelectionErrors = () => {
    setErrors((previous) => ({ ...previous, participants: undefined, percentages: undefined }));
    setPercentageErrors({});
  };

  const changeField = (field: TextField, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const changeMode = (mode: DistributionMode) => {
    setValues((previous) => {
      if (previous.mode === mode) {
        return previous;
      }

      const hasPercentages = previous.selectedIds.some(
        (id) => (previous.percentages[id] ?? "").trim() !== ""
      );

      return {
        ...previous,
        mode,
        percentages:
          mode === "percentage" && !hasPercentages
            ? buildEvenPercentages(previous.selectedIds)
            : previous.percentages,
      };
    });
    clearSelectionErrors();
  };

  const toggleParticipant = (participantId: string) => {
    setValues((previous) => {
      const isSelected = previous.selectedIds.includes(participantId);
      const nextSet = new Set(previous.selectedIds);
      const percentages = { ...previous.percentages };

      if (isSelected) {
        nextSet.delete(participantId);
        delete percentages[participantId];
      } else {
        nextSet.add(participantId);
        percentages[participantId] = "";
      }

      return {
        ...previous,
        selectedIds: participants.filter((p) => nextSet.has(p.id)).map((p) => p.id),
        percentages,
      };
    });
    clearSelectionErrors();
  };

  const selectAll = () => {
    setValues((previous) => {
      const percentages = { ...previous.percentages };
      for (const participant of participants) {
        percentages[participant.id] = percentages[participant.id] ?? "";
      }
      return { ...previous, selectedIds: participants.map((p) => p.id), percentages };
    });
    clearSelectionErrors();
  };

  const selectNone = () => {
    setValues((previous) => ({ ...previous, selectedIds: [], percentages: {} }));
    clearSelectionErrors();
  };

  const changePercentage = (participantId: string, value: string) => {
    setValues((previous) => ({
      ...previous,
      percentages: { ...previous.percentages, [participantId]: value },
    }));
    setPercentageErrors((previous) => {
      const next = { ...previous };
      delete next[participantId];
      return next;
    });
    setErrors((previous) => ({ ...previous, percentages: undefined }));
  };

  const splitPercentagesEvenly = () => {
    setValues((previous) => ({
      ...previous,
      percentages: buildEvenPercentages(previous.selectedIds),
    }));
    clearSelectionErrors();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    const validation = validateExpenseForm(values);
    setErrors(validation.errors);
    setPercentageErrors(validation.percentageErrors);

    if (!validation.payload) {
      return;
    }

    setSubmitError(null);
    setSubmitting(true);

    try {
      await createExpense(token, validation.payload);
      navigate(`/groups/${token}`, { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        const fieldErrors = error.fieldErrors();
        const mapped: ExpenseFormErrors = {
          description: fieldErrors.description,
          amount: fieldErrors.amount,
          expenseDate: fieldErrors.expenseDate,
          payerId: fieldErrors.payerId,
          participants: fieldErrors.distribution,
        };

        setErrors(mapped);
        setSubmitError(Object.values(mapped).some(Boolean) ? null : describeApiError(error));
      } else {
        setSubmitError("Ocurrió un error inesperado. Intentá de nuevo.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return {
    values,
    errors,
    percentageErrors,
    submitError,
    submitting,
    changeField,
    changeMode,
    toggleParticipant,
    selectAll,
    selectNone,
    changePercentage,
    splitPercentagesEvenly,
    handleSubmit,
  };
}