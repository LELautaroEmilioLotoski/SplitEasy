import { ConflictError, NotFoundError, UnprocessableEntityError } from "./http.errors";
import { ErrorCode } from "./errorcode";

export class GroupNotFoundError extends NotFoundError {
  override readonly code: ErrorCode = ErrorCode.GROUP_NOT_FOUND;

  constructor() {
    super("El grupo no existe");
  }
}

export class ParticipantNotFoundError extends NotFoundError {
  override readonly code: ErrorCode = ErrorCode.PARTICIPANT_NOT_FOUND;

  constructor(participantId?: string) {
    super("El participante no existe", participantId ? { participantId } : undefined);
  }
}

export class ExpenseNotFoundError extends NotFoundError {
  override readonly code: ErrorCode = ErrorCode.EXPENSE_NOT_FOUND;

  constructor(expenseId?: string) {
    super("El gasto no existe", expenseId ? { expenseId } : undefined);
  }
}

export class SettlementNotFoundError extends NotFoundError {
  override readonly code: ErrorCode = ErrorCode.SETTLEMENT_NOT_FOUND;

  constructor(settlementId?: string) {
    super("La transferencia no existe", settlementId ? { settlementId } : undefined);
  }
}

export class DuplicateParticipantError extends ConflictError {
  override readonly code: ErrorCode = ErrorCode.PARTICIPANT_DUPLICATED;

  constructor(name: string) {
    super(`Ya existe un participante llamado "${name}" en el grupo`, { name });
  }
}

export class ParticipantNotInGroupError extends UnprocessableEntityError {
  override readonly code: ErrorCode = ErrorCode.PARTICIPANT_NOT_IN_GROUP;

  constructor(participantId: string) {
    super("El participante no pertenece al grupo", { participantId });
  }
}

export class InactiveParticipantError extends UnprocessableEntityError {
  override readonly code: ErrorCode = ErrorCode.PARTICIPANT_INACTIVE;

  constructor(participantId: string) {
    super("El participante está desactivado", { participantId });
  }
}

export class InvalidDistributionError extends UnprocessableEntityError {
  override readonly code: ErrorCode = ErrorCode.INVALID_DISTRIBUTION;

  constructor(message = "La distribución del gasto no es válida", details?: unknown) {
    super(message, details);
  }
}