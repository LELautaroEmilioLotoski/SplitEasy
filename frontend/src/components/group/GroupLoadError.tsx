import { useState } from "react";
import type { ApiError } from "../../services/ApiError";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { ButtonLink } from "../ui/ButtonLink";
import { Card } from "../ui/Card";

interface GroupLoadErrorProps {
  error: ApiError | null;
  onRetry: () => Promise<void>;
}

export function GroupLoadError({ error, onRetry }: GroupLoadErrorProps) {
  const [retrying, setRetrying] = useState(false);
  const isMissing = error?.code === "GROUP_NOT_FOUND" || error?.code === "VALIDATION_ERROR";

  const handleRetry = async () => {
    setRetrying(true);
    await onRetry();
    setRetrying(false);
  };

  if (isMissing) {
    return (
      <Card className="space-y-4 text-center">
        <h1 className="text-2xl font-bold">No encontramos este grupo</h1>
        <p className="text-slate-600">
          Revisá que el enlace esté completo o pedile uno nuevo a quien te lo compartió.
        </p>
        <div>
          <ButtonLink to="/">Volver al inicio</ButtonLink>
        </div>
      </Card>
    );
  }

  return (
    <Alert
      title="No pudimos cargar el grupo"
      action={
        <Button variant="secondary" loading={retrying} onClick={handleRetry}>
          Reintentar
        </Button>
      }
    >
      {error?.message ?? "Ocurrió un error inesperado."}
    </Alert>
  );
}