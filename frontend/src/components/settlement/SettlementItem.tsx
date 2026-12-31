import type { Settlement } from "../../types/settlement";
import { classNames } from "../../utils/classNames";
import { formatMoney, formatTimestampDate } from "../../utils/format";
import { Spinner } from "../ui/Spinner";

interface SettlementItemProps {
  settlement: Settlement;
  saving: boolean;
  disabled: boolean;
  onToggle: (settlementId: string, isPaid: boolean) => void;
}

export function SettlementItem({ settlement, saving, disabled, onToggle }: SettlementItemProps) {
  const { id, from, to, amount, isPaid, paidAt } = settlement;

  return (
    <li>
      <label
        className={classNames(
          "flex cursor-pointer items-center gap-4 rounded-2xl p-4 ring-1 ring-inset",
          "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-600",
          isPaid
            ? "bg-emerald-50 ring-emerald-200 dark:bg-emerald-950 dark:ring-emerald-800"
            : "bg-surface ring-slate-200",
          disabled && "cursor-not-allowed opacity-80"
        )}
      >
        <input
          type="checkbox"
          checked={isPaid}
          disabled={disabled}
          onChange={(event) => onToggle(id, event.target.checked)}
          className="size-6 shrink-0 accent-brand-600"
        />
        <span className="sr-only">{isPaid ? "Pagada. Desmarcar" : "Pendiente. Marcar como pagada"}</span>

        <span className="block min-w-0 flex-1 space-y-1">
          <span className={classNames("block break-words", isPaid && "text-slate-600")}>
            <span className="font-semibold">{from.name}</span> le paga a{" "}
            <span className="font-semibold">{to.name}</span>
          </span>
          <span className="flex flex-wrap items-center gap-2 text-sm">
            {isPaid ? (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-medium text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                Pagada
              </span>
            ) : (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-medium text-amber-900 dark:bg-amber-900 dark:text-amber-100">
                Pendiente
              </span>
            )}
            {isPaid && paidAt && <span className="text-slate-500">el {formatTimestampDate(paidAt)}</span>}
            {saving && (
              <span className="flex items-center gap-1.5 text-slate-500">
                <Spinner size="sm" />
                Guardando…
              </span>
            )}
          </span>
        </span>

        <span
          className={classNames(
            "shrink-0 font-display text-lg font-bold",
            isPaid ? "text-emerald-800 dark:text-emerald-300" : "text-slate-900"
          )}
        >
          {formatMoney(amount)}
        </span>
      </label>
    </li>
  );
}