import type { Balance, BalanceStatus } from "../../types/group";
import { formatMoney } from "../../utils/format";
import { Card } from "../ui/Card";

interface BalancesCardProps {
  balances: Balance[];
  inactiveIds: Set<string>;
}

const statusStyles: Record<BalanceStatus, { label: string; amountClass: string }> = {
  creditor: { label: "Le deben", amountClass: "text-emerald-700 dark:text-emerald-400" },
  debtor: { label: "Debe", amountClass: "text-rose-700 dark:text-rose-400" },
  even: { label: "Al día", amountClass: "text-slate-500" },
};

export function BalancesCard({ balances, inactiveIds }: BalancesCardProps) {
  return (
    <Card className="space-y-2">
      <h2 className="text-lg font-semibold">Saldos</h2>
      <ul className="divide-y divide-slate-100">
        {balances.map((balance) => {
          const style = statusStyles[balance.status];

          return (
            <li key={balance.participantId} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="break-words font-medium">
                  {balance.name}
                  {inactiveIds.has(balance.participantId) && (
                    <span className="ml-2 text-xs font-normal text-slate-500">(desactivado)</span>
                  )}
                </p>
                <p className="text-sm text-slate-500">
                  Pagó {formatMoney(balance.paid)} · Le corresponde {formatMoney(balance.owed)}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm text-slate-600">{style.label}</p>
                {balance.status !== "even" && (
                  <p className={`font-semibold ${style.amountClass}`}>
                    {formatMoney(Math.abs(balance.remaining))}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}