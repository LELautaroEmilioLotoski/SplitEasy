import { useState } from "react";
import { ApiError } from "../services/ApiError.ts";
import { addParticipant, updateParticipant } from "../services/participantService";

function toMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : "Ocurrió un error inesperado. Intentá de nuevo.";
}

export function useParticipantActions(token: string, onChanged: () => Promise<void>) {
  const [adding, setAdding] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const add = async (name: string): Promise<string | null> => {
    setAdding(true);
    setActionError(null);

    try {
      await addParticipant(token, name);
      await onChanged();
      return null;
    } catch (error) {
      return toMessage(error);
    } finally {
      setAdding(false);
    }
  };

  const setActive = async (participantId: string, isActive: boolean): Promise<void> => {
    setPendingId(participantId);
    setActionError(null);

    try {
      await updateParticipant(token, participantId, { isActive });
      await onChanged();
    } catch (error) {
      setActionError(toMessage(error));
    } finally {
      setPendingId(null);
    }
  };

  return { adding, pendingId, actionError, add, setActive };
}