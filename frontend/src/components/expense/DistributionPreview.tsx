import type { Participant } from "../../types/group";
import type { DistributionPreview as Preview } from "../../utils/expenseFormRules";
import { formatMoney, formatPercentage } from "../../utils/format";

interface DistributionPreviewProps {
  preview: Preview;
  participants: Participant[];
}

export function DistributionPreview({ preview, participants }: DistributionPreviewProps) {
  const names = new Map(participants.map((participant) => [participant.id, participant.name]));

  return (
    <section
      aria-labelledby="distribution-preview-title"
      className="space-y-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200"
    >
      <h2 id="distribution-preview-title" className="text-base font-semibold">
        Vista previa del reparto
      </h2>

      {preview.status === "incomplete" ? (
        <p className="text-sm text-slate-600">{preview.message}</p>
      ) : (
        <>
          <ul className="divide-y divide-slate-200">
            {preview.rows.map((row) => (
              <li key={row.participantId} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0 break-words">
                  {names.get(row.participantId)}
                  {row.percentage !== null && (
                    <span className="text-slate-500"> ({formatPercentage(row.percentage)})</span>
                  )}
                </span>
                <span className="shrink-0 font-semibold">{formatMoney(row.amount)}</span>
              </li>
            ))}
          </ul>

          <div className="flex justify-between gap-3 border-t border-slate-300 pt-3 font-semibold">
            <span>Total</span>
            <span>{formatMoney(preview.total)}</span>
          </div>

          {preview.roundingApplied && (
            <p className="text-sm text-slate-600">
              Los centavos que no se pueden dividir en partes exactas se asignan de a uno entre los participantes.
            </p>
          )}
        </>
      )}
    </section>
  );
}