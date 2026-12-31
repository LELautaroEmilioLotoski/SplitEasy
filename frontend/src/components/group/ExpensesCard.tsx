import { Link } from "react-router-dom";
import type { Expense } from "../../types/group";
import { formatExpenseDate, formatMoney, formatPercentage } from "../../utils/format";
import { Card } from "../ui/Card";

interface ExpensesCardProps {
  expenses: Expense[];
  token: string;
}

export function ExpensesCard({ expenses, token }: ExpensesCardProps) {
  return (
    <Card className="space-y-3">
      <h2 className="text-lg font-semibold">Gastos</h2>

      {expenses.length === 0 ? (
        <div className="space-y-3 py-4 text-center">
          <p className="text-slate-600">Todavía no hay gastos cargados.</p>
          <Link
            to={`/groups/${token}/expenses/new`}
            className="font-semibold text-brand-700 underline underline-offset-4 dark:text-brand-300"
          >
            Agregar el primer gasto
          </Link>
        </div>
      ) : (
        <ul className="space-y-2">
          {expenses.map((expense) => (
            <li key={expense.id}>
              <details className="rounded-xl ring-1 ring-inset ring-slate-200 open:bg-slate-50">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 rounded-xl p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 [&::-webkit-details-marker]:hidden">
                  <div className="min-w-0">
                    <p className="break-words font-medium">{expense.description}</p>
                    <p className="text-sm text-slate-500">
                      Pagó {expense.payer.name} · {formatExpenseDate(expense.expenseDate)}
                      {expense.category !== "general" && ` · ${expense.category}`}
                    </p>
                    <p className="mt-1 text-sm text-brand-700 dark:text-brand-300">Ver reparto</p>
                  </div>
                  <p className="shrink-0 font-semibold">{formatMoney(expense.amount)}</p>
                </summary>

                <ul className="space-y-1 border-t border-slate-200 px-4 py-3 text-sm">
                  {expense.shares.map((share) => (
                    <li key={share.participantId} className="flex justify-between gap-3">
                      <span className="min-w-0 break-words">
                        {share.name}
                        {share.percentage !== null && (
                          <span className="text-slate-500"> ({formatPercentage(share.percentage)})</span>
                        )}
                      </span>
                      <span className="shrink-0 font-medium">{formatMoney(share.shareAmount)}</span>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}