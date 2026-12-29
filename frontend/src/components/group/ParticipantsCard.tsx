import { useState } from "react";
import type { FormEvent } from "react";
import type { Participant } from "../../types/group";
import { classNames } from "../../utils/classNames";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { TextField } from "../ui/TextField";
import { validateParticipantName } from "../../utils/groupFormRules";

interface ParticipantsCardProps {
  participants: Participant[];
  adding: boolean;
  pendingId: string | null;
  actionError: string | null;
  onAdd: (name: string) => Promise<string | null>;
  onSetActive: (participantId: string, isActive: boolean) => Promise<void>;
}

export function ParticipantsCard({
  participants,
  adding,
  pendingId,
  actionError,
  onAdd,
  onSetActive,
}: ParticipantsCardProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | undefined>();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (adding) {
      return;
    }

    const validationError = validateParticipantName(
      name,
      participants.map((participant) => participant.name),
    );

    if (validationError) {
      setError(validationError);
      return;
    }

    const serverError = await onAdd(name.trim());

    if (serverError) {
      setError(serverError);
      return;
    }

    setName("");
    setError(undefined);
  };

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Participantes</h2>
        <p className="text-sm text-slate-600">
          Los participantes desactivados conservan sus gastos y saldos, pero no
          se pueden usar en gastos nuevos.
        </p>
      </div>

      <ul className="space-y-2">
        {participants.map((participant) => (
          <li
            key={participant.id}
            className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 py-1 pl-4 pr-1 ring-1 ring-inset ring-slate-200"
          >
            <div className="min-w-0">
              <p
                className={classNames(
                  "break-words font-medium",
                  !participant.isActive && "text-slate-500",
                )}
              >
                {participant.name}
              </p>
              {!participant.isActive && (
                <p className="text-xs text-slate-500">Desactivado</p>
              )}
            </div>
            <Button
              variant="ghost"
              loading={pendingId === participant.id}
              disabled={pendingId !== null}
              aria-label={`${participant.isActive ? "Desactivar" : "Reactivar"} a ${participant.name}`}
              onClick={() => onSetActive(participant.id, !participant.isActive)}
            >
              {participant.isActive ? "Desactivar" : "Reactivar"}
            </Button>
          </li>
        ))}
      </ul>

      {actionError && <Alert variant="error">{actionError}</Alert>}

      <form onSubmit={handleSubmit} noValidate className="w-full">
        <section className="flex w-full items-end gap-1.5">
          <div className="flex-1">
            <TextField
              label="Nuevo participante"
              placeholder="Agregar a alguien más"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError(undefined);
              }}
              error={error}
              disabled={adding}
              autoComplete="off"
              className="w-full"
            />
          </div>
          <Button type="submit" variant="secondary" loading={adding}>
            Agregar
          </Button>
        </section>
      </form>
    </Card>
  );
}
