import type { KeyboardEvent } from "react";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { FieldMessage } from "../components/ui/FieldMessage";
import { TextAreaField } from "../components/ui/TextAreaField";
import { TextField } from "../components/ui/TextField";
import { useCreateGroupForm } from "../hooks/useCreateGroupForm";
import { GROUP_DESCRIPTION_MAX, PARTICIPANTS_MIN } from "../utils/groupFormRules";

const PARTICIPANT_INPUT_ID = "new-participant";

const focusParticipantInput = () => {
  document.getElementById(PARTICIPANT_INPUT_ID)?.focus();
};

export function CreateGroupPage() {
  const form = useCreateGroupForm();

  const handleParticipantKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") {
      return;
    }
    event.preventDefault();
    if (!event.nativeEvent.isComposing) {
      form.addParticipant();
    }
  };

  const handleAddClick = () => {
    if (form.addParticipant()) {
      focusParticipantInput();
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Crear un grupo</h1>
        <p className="mt-1 text-slate-600">Armalo en un minuto y compartí el enlace con los demás.</p>
      </div>

      <Card>
        <form onSubmit={form.handleSubmit} noValidate>
          <fieldset disabled={form.submitting} className="m-0 min-w-0 space-y-6 border-0 p-0">
            <TextField
              label="Nombre del grupo"
              placeholder="Ej.: Viaje a Mendoza"
              value={form.name}
              onChange={(event) => form.changeName(event.target.value)}
              error={form.errors.name}
              autoComplete="off"
            />

            <TextAreaField
              label="Descripción (opcional)"
              placeholder="Contanos de qué se trata"
              value={form.description}
              onChange={(event) => form.changeDescription(event.target.value)}
              error={form.errors.description}
              hint={`Hasta ${GROUP_DESCRIPTION_MAX} caracteres`}
            />

            <div className="space-y-3">
              <div>
                <h2 className="text-base font-semibold">Participantes</h2>
                <p className="text-sm text-slate-500">
                  Sumá al menos {PARTICIPANTS_MIN} personas, incluyéndote.
                </p>
              </div>

              <div className="flex items-start gap-2">
                <div className="flex-1">
                  <TextField
                    id={PARTICIPANT_INPUT_ID}
                    label="Nombre del participante"
                    placeholder="Nombre de la persona"
                    value={form.newParticipant}
                    onChange={(event) => form.changeNewParticipant(event.target.value)}
                    onKeyDown={handleParticipantKeyDown}
                    error={form.errors.newParticipant}
                    autoComplete="off"
                    enterKeyHint="done"
                  />
                </div>
                <Button variant="secondary" onClick={handleAddClick}>
                  Agregar
                </Button>
              </div>

              {form.participants.length > 0 && (
                <ul aria-label="Participantes agregados" className="space-y-2">
                  {form.participants.map((participant, index) => (
                    <li
                      key={participant.toLowerCase()}
                      className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 py-1 pl-4 pr-1 ring-1 ring-inset ring-slate-200"
                    >
                      <span className="min-w-0 break-words font-medium">{participant}</span>
                      <Button
                        variant="ghost"
                        aria-label={`Quitar a ${participant}`}
                        onClick={() => form.removeParticipant(index)}
                      >
                        Quitar
                      </Button>
                    </li>
                  ))}
                </ul>
              )}

              <p className="text-sm text-slate-500" aria-live="polite">
                {form.participants.length} {form.participants.length === 1 ? "participante" : "participantes"}
              </p>
              <FieldMessage id="participants-message" error={form.errors.participants} />
            </div>

            {form.submitError && <Alert variant="error">{form.submitError}</Alert>}

            <Button type="submit" size="lg" fullWidth loading={form.submitting}>
              {form.submitting ? "Creando grupo…" : "Crear grupo"}
            </Button>
          </fieldset>
        </form>
      </Card>
    </div>
  );
}