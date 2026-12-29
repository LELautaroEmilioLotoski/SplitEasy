import { Card } from "./ui/Card";

interface PagePlaceholderProps {
  title: string;
  task: string;
  detail?: string;
}

export function PagePlaceholder({ title, task, detail }: PagePlaceholderProps) {
  return (
    <Card className="mx-auto max-w-xl">
      <h1 className="font-display text-xl font-semibold sm:text-4xl">{title}</h1>
      <p className="mt-3 text-base leading-relaxed text-muted">
        Esta pantalla se construye en la {task}.
      </p>
      {detail && (
        <p className="mt-8 break-all border-t border-line pt-5 text-sm text-muted">
          {detail}
        </p>
      )}
    </Card>
  );
}
