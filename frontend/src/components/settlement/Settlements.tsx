import { Link } from "react-router-dom";
import { useSettlements } from "../../hooks/useSettlements";
import { formatMoney } from "../../utils/format";
import { GroupLoadError } from "../group/GroupLoadError";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { ButtonLink } from "../ui/ButtonLink";
import { Card } from "../ui/Card";
import { LoadingState } from "../ui/LoadingState";
import { SettlementItem } from "./SettlementItem";

interface SettlementsProps {
  token: string;
}

export function Settlements({ token }: SettlementsProps) {
  const { view, error, loading, reload, pendingId, actionError, notice, toggle } = useSettlements(token);

  if (loading) {
    return <LoadingState message="Calculando las transferencias…" />;
  }

  if (!view) {
    return <GroupLoadError error={error} onRetry={reload} />;
  }

  const pending = view.settlements.filter((settlement) => !settlement.isPaid);
  const paid = view.settlements.filter((settlement) => settlement.isPaid);
  const { allSettled, pendingAmount, pendingCount } = view.summary;
  const isEmpty = view.settlements.length === 0;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link
          to={`/groups/${token}`}
          className="text-sm font-medium text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
        >
          ← Volver al grupo
        </Link>
        <h1 className="mt-2 text-3xl font-bold">Liquidación</h1>
        <p className="mt-1 text-slate-600">
          Estas son las transferencias para dejar las cuentas saldadas. Tildá cada una cuando se haga el pago:
          los gastos no se modifican.
        </p>
      </div>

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

      {notice && <Alert variant="info">{notice}</Alert>}
      {actionError && <Alert variant="error">{actionError}</Alert>}

      {isEmpty && (
        <Card className="space-y-4 text-center">
          <h2 className="text-xl font-semibold">No hay transferencias para mostrar</h2>
          <p className="text-slate-600">
            Cuando haya gastos con saldos pendientes, vas a ver acá quién le paga a quién.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink to={`/groups/${token}/expenses/new`}>Agregar gasto</ButtonLink>
            <ButtonLink to={`/groups/${token}`} variant="secondary">
              Volver al grupo
            </ButtonLink>
          </div>
        </Card>
      )}

      {!isEmpty && allSettled && (
        <Alert variant="success" title="¡Todo saldado!">
          Ya se confirmaron todas las transferencias. No quedan deudas pendientes en el grupo.
        </Alert>
      )}

      {!isEmpty && !allSettled && (
        <Card>
          <p className="text-sm text-slate-500">Falta transferir</p>
          <p className="mt-1 font-display text-3xl font-bold">{formatMoney(pendingAmount)}</p>
          <p className="mt-1 text-sm text-slate-600">
            {pendingCount} {pendingCount === 1 ? "transferencia pendiente" : "transferencias pendientes"}
          </p>
        </Card>
      )}

      {pending.length > 0 && (
        <section aria-labelledby="pending-title" className="space-y-3">
          <h2 id="pending-title" className="text-lg font-semibold">
            Pendientes ({pending.length})
          </h2>
          <ul className="space-y-2">
            {pending.map((settlement) => (
              <SettlementItem
                key={settlement.id}
                settlement={settlement}
                saving={pendingId === settlement.id}
                disabled={pendingId !== null}
                onToggle={toggle}
              />
            ))}
          </ul>
        </section>
      )}

      {paid.length > 0 && (
        <section aria-labelledby="paid-title" className="space-y-3">
          <h2 id="paid-title" className="text-lg font-semibold">
            Pagadas ({paid.length})
          </h2>
          <ul className="space-y-2">
            {paid.map((settlement) => (
              <SettlementItem
                key={settlement.id}
                settlement={settlement}
                saving={pendingId === settlement.id}
                disabled={pendingId !== null}
                onToggle={toggle}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}