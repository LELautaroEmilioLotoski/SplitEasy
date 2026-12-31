interface FieldMessageProps {
  id: string;
  error?: string;
  hint?: string;
}

export function FieldMessage({ id, error, hint }: FieldMessageProps) {
  if (error) {
    return (
      <p id={id} role="alert" className="text-sm leading-relaxed text-rose-700 dark:text-rose-400">
        {error}
      </p>
    );
  }

  if (hint) {
    return (
      <p id={id} className="text-sm leading-relaxed text-muted">
        {hint}
      </p>
    );
  }

  return null;
}
