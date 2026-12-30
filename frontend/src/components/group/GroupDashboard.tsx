import { useGroupDetail } from "../../hooks/useGroupDetail";
import { useParticipantActions } from "../../hooks/useParticipantActions";
import { formatMoney } from "../../utils/format";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { ButtonLink } from "../ui/ButtonLink";
import { Card } from "../ui/Card";
import { LoadingState } from "../ui/LoadingState";
import { BalancesCard } from "./BalancesCard";
import { ExpensesCard } from "./ExpensesCard";
import { ParticipantsCard } from "./ParticipantsCard";
import { ShareLinkCard } from "./ShareLinkCard";
import { GroupLoadError } from "./GroupLoadError";

interface GroupDashboardProps {
  token: string;
}

export function GroupDashboard({ token }: GroupDashboardProps) {
  const { detail, error, loading, reload } = useGroupDetail(token);
  const participantActions = useParticipantActions(token, reload);

  if (loading) {
    return <LoadingState message="Cargando el grupo…" />;
  }

  if (!detail) {
    return <GroupLoadError error={error} onRetry={reload} />;
  }

  const inactiveIds = new Set(
    detail.participants.filter((participant) => !participant.isActive).map((participant) => participant.id)
  );
  const { allSettled, pendingAmount } = detail.settlementStatus;

  return (
    <div className="space-y-6">
      {error && (
        <Alert
          title="No pudimos actualizar los datos"
          action={
            <Button variant="secondary" onClick={reload}>
              Reintentar
            </Button>
          }
        >
          Lo que ves puede estar desactualizado.
        </Alert>
      )}

      <div className="space-y-4">
        <div>
          <h1 className="break-words text-3xl font-bold">{detail.group.name}</h1>
          {detail.group.description && (
            <p className="mt-1 whitespace-pre-line break-words text-slate-600">{detail.group.description}</p>
          )}
        </div>
        <ButtonLink to={`/groups/${token}/expenses/new`} size="lg">
          Agregar gasto
        </ButtonLink>
      </div>

      <ShareLinkCard token={token} groupName={detail.group.name} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <Card>
          <p className="text-sm text-slate-500">Total gastado</p>
          <p className="mt-1 font-display text-2xl font-bold">{formatMoney(detail.totalSpent)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Gastos</p>
          <p className="mt-1 font-display text-2xl font-bold">{detail.expenses.length}</p>
        </Card>
      </div>

      {detail.expenses.length > 0 && (
        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">{allSettled ? "Todo saldado" : "Saldar las cuentas"}</h2>
            <p className="text-slate-600">
              {allSettled
                ? "No quedan deudas pendientes en el grupo."
                : `Falta transferir ${formatMoney(pendingAmount)} entre los participantes.`}
            </p>
          </div>
          <ButtonLink to={`/groups/${token}/settlements`} variant={allSettled ? "secondary" : "primary"}>
            {allSettled ? "Ver transferencias" : "Ver liquidación"}
          </ButtonLink>
        </Card>
      )}

      <BalancesCard balances={detail.balances} inactiveIds={inactiveIds} />

      <ExpensesCard expenses={detail.expenses} token={token} />

      <ParticipantsCard
        participants={detail.participants}
        adding={participantActions.adding}
        pendingId={participantActions.pendingId}
        actionError={participantActions.actionError}
        onAdd={participantActions.add}
        onSetActive={participantActions.setActive}
      />
    </div>
  );
}