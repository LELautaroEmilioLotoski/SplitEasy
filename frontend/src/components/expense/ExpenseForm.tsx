import { useExpenseForm } from "../../hooks/useExpenseForm";
import type { Participant } from "../../types/group";
import { buildDistributionPreview, MAX_AMOUNT_CENTS, parseAmountToCents } from "../../utils/expenseFormRules";
import type { DistributionMode } from "../../utils/expenseFormRules";
import { formatMoney } from "../../utils/format";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { ButtonLink } from "../ui/ButtonLink";
import { Card } from "../ui/Card";
import { SelectField } from "../ui/SelectField";
import { TextField } from "../ui/TextField";
import { DistributionPreview } from "./DistributionPreview";
import { ParticipantShareSelector } from "./ParticipantShareSelector";

const modeOptions: Array<{ value: DistributionMode; title: string; description: string }> = [
  { value: "equal", title: "En partes iguales", description: "Todos los elegidos pagan lo mismo" },
  { value: "percentage", title: "Por porcentajes", description: "Definí cuánto le toca a cada uno" },
];

interface ExpenseFormProps {
  token: string;
  participants: Participant[];
}

export function ExpenseForm({ token, participants }: ExpenseFormProps) {
  const form = useExpenseForm(token, participants);
  const { values } = form;

  const cents = parseAmountToCents(values.amount);
  const amountHint =
    cents !== null && cents > 0 && cents <= MAX_AMOUNT_CENTS
      ? `Se registrará ${formatMoney(cents)}`
      : "Ej.: 1500 o 1500,50";

  const preview = buildDistributionPreview(values);

  return (
    <Card>
      <form onSubmit={form.handleSubmit} noValidate>
        <fieldset disabled={form.submitting} className="m-0 min-w-0 space-y-6 border-0 p-0">
          <TextField
            label="Descripción"
            placeholder="Ej.: Cena en el restaurante"
            value={values.description}
            onChange={(event) => form.changeField("description", event.target.value)}
            error={form.errors.description}
            autoComplete="off"
          />

          <TextField
            label="Importe en pesos"
            placeholder="0,00"
            inputMode="decimal"
            value={values.amount}
            onChange={(event) => form.changeField("amount", event.target.value)}
            hint={amountHint}
            error={form.errors.amount}
            autoComplete="off"
          />

          <TextField
            label="Fecha del gasto"
            type="date"
            value={values.expenseDate}
            onChange={(event) => form.changeField("expenseDate", event.target.value)}
            error={form.errors.expenseDate}
          />

          <SelectField
            label="¿Quién pagó?"
            placeholder="Elegí quién pagó"
            options={participants.map((participant) => ({ value: participant.id, label: participant.name }))}
            value={values.payerId}
            onChange={(event) => form.changeField("payerId", event.target.value)}
            error={form.errors.payerId}
          />

          <fieldset className="m-0 min-w-0 space-y-2 border-0 p-0">
            <legend className="mb-1 text-sm font-medium text-slate-800">¿Cómo se reparte?</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {modeOptions.map((option) => (
                <label
                  key={option.value}
                  className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl bg-surface p-3 ring-1 ring-inset ring-slate-300 has-[:checked]:bg-brand-50 has-[:checked]:ring-2 has-[:checked]:ring-brand-600 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-600"
                >
                  <input
                    type="radio"
                    name="distribution-mode"
                    value={option.value}
                    checked={values.mode === option.value}
                    onChange={() => form.changeMode(option.value)}
                    className="mt-1 size-4 accent-brand-600"
                  />
                  <span>
                    <span className="block font-medium">{option.title}</span>
                    <span className="block text-sm text-slate-500">{option.description}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <ParticipantShareSelector
            participants={participants}
            selectedIds={values.selectedIds}
            mode={values.mode}
            percentages={values.percentages}
            percentageErrors={form.percentageErrors}
            error={form.errors.participants}
            percentagesError={form.errors.percentages}
            onToggle={form.toggleParticipant}
            onSelectAll={form.selectAll}
            onSelectNone={form.selectNone}
            onChangePercentage={form.changePercentage}
            onSplitEvenly={form.splitPercentagesEvenly}
          />

          <DistributionPreview preview={preview} participants={participants} />

          {form.submitError && <Alert variant="error">{form.submitError}</Alert>}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <ButtonLink to={`/groups/${token}`} variant="secondary" size="lg">
              Cancelar
            </ButtonLink>
            <Button type="submit" size="lg" loading={form.submitting}>
              {form.submitting ? "Guardando…" : "Guardar gasto"}
            </Button>
          </div>
        </fieldset>
      </form>
    </Card>
  );
}