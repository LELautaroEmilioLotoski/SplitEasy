import { Spinner } from "./Spinner";

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = "Cargando…" }: LoadingStateProps) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-20 text-muted">
      <Spinner size="lg" className="text-brand-600 dark:text-brand-400" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
