export const GROUP_NAME_MAX = 100;
export const GROUP_DESCRIPTION_MAX = 500;
export const PARTICIPANT_NAME_MAX = 60;
export const PARTICIPANTS_MIN = 2;
export const PARTICIPANTS_MAX = 50;

export function validateGroupName(value: string): string | undefined {
  const trimmed = value.trim();

  if (!trimmed) {
    return "El nombre es obligatorio";
  }
  if (trimmed.length > GROUP_NAME_MAX) {
    return `El nombre no puede superar los ${GROUP_NAME_MAX} caracteres`;
  }
  return undefined;
}

export function validateDescription(value: string): string | undefined {
  if (value.trim().length > GROUP_DESCRIPTION_MAX) {
    return `La descripción no puede superar los ${GROUP_DESCRIPTION_MAX} caracteres`;
  }
  return undefined;
}

export function validateParticipantName(value: string, existing: string[]): string | undefined {
  const trimmed = value.trim();

  if (!trimmed) {
    return "Escribí el nombre de la persona";
  }
  if (trimmed.length > PARTICIPANT_NAME_MAX) {
    return `El nombre no puede superar los ${PARTICIPANT_NAME_MAX} caracteres`;
  }
  if (existing.some((name) => name.toLowerCase() === trimmed.toLowerCase())) {
    return "Esa persona ya está en la lista";
  }
  if (existing.length >= PARTICIPANTS_MAX) {
    return `No puede haber más de ${PARTICIPANTS_MAX} participantes`;
  }
  return undefined;
}

export function validateParticipantsCount(participants: string[]): string | undefined {
  if (participants.length < PARTICIPANTS_MIN) {
    return `Agregá al menos ${PARTICIPANTS_MIN} participantes para poder dividir gastos`;
  }
  return undefined;
}