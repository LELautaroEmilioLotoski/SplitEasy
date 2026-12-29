import { ButtonLink } from "../components/ui/ButtonLink";
import { Card } from "../components/ui/Card";

export function NotFoundPage() {
  return (
    <Card className="mx-auto max-w-lg">
      <h1 className="font-display text-xl font-semibold sm:text-4xl">
        No encontramos esta página
      </h1>
      <p className="mt-3 text-base leading-relaxed text-muted">
        Puede que el enlace esté incompleto o que ya no exista.
      </p>
      <div className="mt-8">
        <ButtonLink to="/">Volver al inicio</ButtonLink>
      </div>
      <p className="mt-10 border-t border-line pt-5 text-sm text-muted">Error 404</p>
    </Card>
  );
}
