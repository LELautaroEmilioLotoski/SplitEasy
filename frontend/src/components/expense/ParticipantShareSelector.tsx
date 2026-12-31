import type { Participant } from "../../types/group";
import { classNames } from "../../utils/classNames";
import type { DistributionMode } from "../../utils/expenseFormRules";
import { summarizePercentages } from "../../utils/expenseFormRules";
import { formatBasisPoints } from "../../utils/format";
import { Button } from "../ui/Button";
import { FieldMessage } from "../ui/FieldMessage";
import { inputClasses } from "../ui/fieldStyles";

const TOTAL_BASIS_POINTS = 10000;

interface ParticipantShareSelectorProps {
  participants: Participant[];
  selectedIds: string[];
  mode: DistributionMode;
  percentages: Record<string, string>;
  percentageErrors: Record<string, string>;
  error?: string;
  percentagesError?: string;
  onToggle: (participantId: string) => void;
  onSelectAll: () => void;
  onSelectNone: () => void;
  onChangePercentage: (participantId: string, value: string) => void;
  onSplitEvenly: () => void;
}

export function ParticipantShareSelector({
  participants,
  selectedIds,
  mode,
  percentages,
  percentageErrors,
  error,
  percentagesError,
  onToggle,
  onSelectAll,
  onSelectNone,
  onChangePercentage,
  onSplitEvenly,
}: ParticipantShareSelectorProps) {
  const isPercentage = mode === "percentage";
  const summary = summarizePercentages(selectedIds, percentages);
  const difference = TOTAL_BASIS_POINTS - summary.totalBasisPoints;
  const isExact = !summary.incomplete && difference === 0;

  let differenceNote = "";
  if (difference > 0) {
    differenceNote = ` · Faltan ${formatBasisPoints(difference)} %`;
  } else if (difference < 0) {
    differenceNote = ` · Sobran ${formatBasisPoints(-difference)} %`;
  }

  return (
    <fieldset className="m-0 min-w-0 space-y-3 border-0 p-0">
      <legend className="mb-1 text-sm font-medium text-slate-800">¿Entre quiénes se reparte?</legend>

      <div className="flex gap-2">
        <Button variant="secondary" onClick={onSelectAll}>
          Todos
        </Button>
        <Button variant="secondary" onClick={onSelectNone}>
          Ninguno
        </Button>
      </div>

      <ul className="space-y-2">
        {participants.map((participant) => {
          const checked = selectedIds.includes(participant.id);
          const percentageError = percentageErrors[participant.id];

          return (
            <li key={participant.id} className="rounded-xl ring-1 ring-inset ring-slate-200">
              <div className="flex min-h-11 items-center justify-between gap-3 px-3 py-1">
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle(participant.id)}
                    className="size-5 shrink-0 accent-brand-600"
                  />
                  <span className="min-w-0 break-words font-medium">{participant.name}</span>
                </label>

                {isPercentage && checked && (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <div className="w-24">
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        aria-label={`Porcentaje de ${participant.name}`}
                        aria-invalid={percentageError ? true : undefined}
                        value={percentages[participant.id] ?? ""}
                        onChange={(event) => onChangePercentage(participant.id, event.target.value)}
                        className={classNames("min-h-11 text-right", inputClasses(Boolean(percentageError)))}
                      />
                    </div>
                    <span aria-hidden="true" className="text-slate-500">
                      %
                    </span>
                  </div>
                )}
              </div>
              {percentageError && (
                <p role="alert" className="px-3 pb-2 text-sm text-rose-700 dark:text-rose-400">
                  {percentageError}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {isPercentage && selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 ring-1 ring-inset ring-slate-200">
          <p
            aria-live="polite"
            className={classNames(
              "text-sm font-medium",
              isExact ? "text-emerald-700 dark:text-emerald-400" : "text-amber-800 dark:text-amber-300"
            )}
          >
            Suma: {formatBasisPoints(summary.totalBasisPoints)} %{differenceNote}
            {summary.incomplete && " · Hay porcentajes sin completar"}
          </p>
          <Button variant="secondary" onClick={onSplitEvenly}>
            Repartir parejo
          </Button>
        </div>
      )}

      <FieldMessage id="participants-message" error={error ?? percentagesError} />
    </fieldset>
  );
}