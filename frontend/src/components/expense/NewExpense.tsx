import { Link } from "react-router-dom";
import { useGroupDetail } from "../../hooks/useGroupDetail";
import { GroupLoadError } from "../group/GroupLoadError";
import { ButtonLink } from "../ui/ButtonLink";
import { Card } from "../ui/Card";
import { LoadingState } from "../ui/LoadingState";
import { ExpenseForm } from "./ExpenseForm";

interface NewExpenseProps {
  token: string;
}

export function NewExpense({ token }: NewExpenseProps) {
  const { detail, error, loading, reload } = useGroupDetail(token);

  if (loading) {
    return <LoadingState message="Cargando participantes…" />;
  }

  if (!detail) {
    return <GroupLoadError error={error} onRetry={reload} />;
  }

  const activeParticipants = detail.participants.filter((participant) => participant.isActive);

  if (activeParticipants.length === 0) {
    return (
      <Card className="space-y-4 text-center">
        <h1 className="text-2xl font-bold">No hay participantes activos</h1>
        <p className="text-slate-600">Reactivá o agregá participantes desde el grupo para poder cargar gastos.</p>
        <div>
          <ButtonLink to={`/groups/${token}`}>Volver al grupo</ButtonLink>
        </div>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link
          to={`/groups/${token}`}
          className="text-sm font-medium text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
        >
          ← Volver al grupo
        </Link>
        <h1 className="mt-2 text-3xl font-bold">Nuevo gasto</h1>
      </div>
      <ExpenseForm token={token} participants={activeParticipants} />
    </div>
  );
}