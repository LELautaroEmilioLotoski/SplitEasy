import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../services/ApiError";
import { createGroup } from "../services/groupService";
import {
  validateDescription,
  validateGroupName,
  validateParticipantName,
  validateParticipantsCount,
} from "../utils/groupFormRules";

interface CreateGroupFormErrors {
  name?: string;
  description?: string;
  participants?: string;
  newParticipant?: string;
}

const hasErrors = (errors: CreateGroupFormErrors): boolean => Object.values(errors).some(Boolean);

export function useCreateGroupForm() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [participants, setParticipants] = useState<string[]>([]);
  const [newParticipant, setNewParticipant] = useState("");
  const [errors, setErrors] = useState<CreateGroupFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const clearError = (field: keyof CreateGroupFormErrors) => {
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const changeName = (value: string) => {
    setName(value);
    clearError("name");
  };

  const changeDescription = (value: string) => {
    setDescription(value);
    clearError("description");
  };

  const changeNewParticipant = (value: string) => {
    setNewParticipant(value);
    clearError("newParticipant");
  };

  const addParticipant = (): boolean => {
    const error = validateParticipantName(newParticipant, participants);

    if (error) {
      setErrors((previous) => ({ ...previous, newParticipant: error }));
      return false;
    }

    setParticipants((previous) => [...previous, newParticipant.trim()]);
    setNewParticipant("");
    setErrors((previous) => ({ ...previous, newParticipant: undefined, participants: undefined }));
    return true;
  };

  const removeParticipant = (index: number) => {
    setParticipants((previous) => previous.filter((_, position) => position !== index));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    let finalParticipants = participants;

    if (newParticipant.trim()) {
      const pendingError = validateParticipantName(newParticipant, participants);
      if (pendingError) {
        setErrors({ newParticipant: pendingError });
        return;
      }
      finalParticipants = [...participants, newParticipant.trim()];
    }

    const nextErrors: CreateGroupFormErrors = {
      name: validateGroupName(name),
      description: validateDescription(description),
      participants: validateParticipantsCount(finalParticipants),
    };

    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);

    try {
      const response = await createGroup({
        name: name.trim(),
        description: description.trim() || undefined,
        participants: finalParticipants,
      });

      navigate(`/groups/${response.group.shareToken}`, { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        const fieldErrors = error.fieldErrors();
        const mapped: CreateGroupFormErrors = {
          name: fieldErrors.name,
          description: fieldErrors.description,
          participants: fieldErrors.participants,
        };

        setErrors(mapped);
        setSubmitError(hasErrors(mapped) ? null : error.message);
      } else {
        setSubmitError("Ocurrió un error inesperado. Intentá de nuevo.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return {
    name,
    description,
    participants,
    newParticipant,
    errors,
    submitError,
    submitting,
    changeName,
    changeDescription,
    changeNewParticipant,
    addParticipant,
    removeParticipant,
    handleSubmit,
  };
}