import { useState } from "react";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { LoadingState } from "../components/ui/LoadingState";
import { Skeleton } from "../components/ui/Skeleton";
import { TextAreaField } from "../components/ui/TextAreaField";
import { TextField } from "../components/ui/TextField";

const brandSwatches = [
  { name: "50", className: "bg-brand-50" },
  { name: "100", className: "bg-brand-100" },
  { name: "200", className: "bg-brand-200" },
  { name: "300", className: "bg-brand-300" },
  { name: "400", className: "bg-brand-400" },
  { name: "500", className: "bg-brand-500" },
  { name: "600", className: "bg-brand-600" },
  { name: "700", className: "bg-brand-700" },
  { name: "800", className: "bg-brand-800" },
  { name: "900", className: "bg-brand-900" },
];

const semanticSwatches = [
  { name: "A favor", className: "bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:ring-emerald-800" },
  { name: "Debe", className: "bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:ring-rose-800" },
  { name: "Pendiente", className: "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:ring-amber-800" },
];

export function DesignSystemPage() {
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 1500);
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Identidad visual</h1>
        <p className="mt-2 text-base text-muted">
          Vista temporal de desarrollo. No se publica en producción.
        </p>
      </div>

      <Card className="space-y-5">
        <h2 className="text-lg font-semibold">Tipografía</h2>
        <p className="font-display text-4xl font-semibold">Títulos en Plus Jakarta Sans</p>
        <p className="max-w-2xl text-base leading-relaxed text-ink">
          Texto de párrafo en Inter. Dividí los gastos del viaje sin hacer cuentas.
        </p>
        <p className="text-sm text-muted">Texto secundario y ayudas: $ 15.000,50</p>
      </Card>

      <Card className="space-y-5">
        <h2 className="text-lg font-semibold">Colores</h2>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
          {brandSwatches.map((swatch) => (
            <div key={swatch.name} className="space-y-1.5 text-center text-xs text-muted">
              <div className={`h-12 rounded-lg ring-1 ring-inset ring-line ${swatch.className}`} />
              {swatch.name}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 border-t border-line pt-5">
          {semanticSwatches.map((swatch) => (
            <span
              key={swatch.name}
              className={`rounded-full px-3 py-1 text-sm font-medium ring-1 ring-inset ${swatch.className}`}
            >
              {swatch.name}
            </span>
          ))}
        </div>
      </Card>

      <Card className="space-y-5">
        <h2 className="text-lg font-semibold">Botones</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Principal</Button>
          <Button variant="secondary">Secundario</Button>
          <Button variant="ghost">Texto</Button>
          <Button variant="danger">Eliminar</Button>
          <Button disabled>Deshabilitado</Button>
        </div>
        <div className="flex flex-wrap gap-3 border-t border-line pt-5">
          <Button size="lg">Grande</Button>
          <Button loading={saving} onClick={handleSave}>
            {saving ? "Guardando…" : "Probar estado de carga"}
          </Button>
        </div>
        <Button fullWidth>Ancho completo (móvil)</Button>
      </Card>

      <Card className="space-y-5">
        <h2 className="text-lg font-semibold">Formularios</h2>
        <div className="max-w-lg space-y-5">
          <TextField label="Nombre del grupo" placeholder="Viaje a Mendoza" hint="Máximo 100 caracteres" />
          <TextField label="Con error" defaultValue="" error="El nombre es obligatorio" />
          <TextAreaField label="Descripción (opcional)" placeholder="Contanos de qué se trata" />
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">Mensajes</h2>
        <Alert variant="error" title="No pudimos guardar el gasto">
          Revisá tu conexión e intentá de nuevo.
        </Alert>
        <Alert variant="success">El enlace se copió al portapapeles.</Alert>
        <Alert variant="info">Todas las transferencias están saldadas.</Alert>
      </Card>

      <Card className="space-y-5">
        <h2 className="text-lg font-semibold">Estados de carga</h2>
        <LoadingState message="Cargando el grupo…" />
        <div className="space-y-3">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      </Card>
    </div>
  );
}
