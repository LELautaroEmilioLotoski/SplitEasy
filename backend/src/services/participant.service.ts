import { AppDataSource } from "../config/data-source";
import { Participant } from "../entities/Participant";
import { DuplicateParticipantError, ParticipantNotFoundError, readCode } from "../errors";
import { CreateParticipantInput, UpdateParticipantInput } from "../validators/participant.validator";
import { findGroupByToken } from "./group.service";

const participantRepository = () => AppDataSource.getRepository(Participant);

async function assertNameAvailable(
  groupId: string,
  name: string,
  excludeId?: string
): Promise<void> {
  const query = participantRepository()
    .createQueryBuilder("participant")
    .where("participant.groupId = :groupId", { groupId })
    .andWhere("LOWER(participant.name) = LOWER(:name)", { name });

  if (excludeId) {
    query.andWhere("participant.id <> :excludeId", { excludeId });
  }

  if ((await query.getCount()) > 0) {
    throw new DuplicateParticipantError(name);
  }
}

async function saveParticipant(participant: Participant): Promise<Participant> {
  try {
    return await participantRepository().save(participant);
  } catch (error) {
    if (readCode(error) === "23505") {
      throw new DuplicateParticipantError(participant.name);
    }
    throw error;
  }
}

export async function createParticipant(
  token: string,
  input: CreateParticipantInput
): Promise<Participant> {
  const group = await findGroupByToken(token);
  await assertNameAvailable(group.id, input.name);

  const participant = participantRepository().create({
    groupId: group.id,
    name: input.name,
    isActive: true,
  });

  return saveParticipant(participant);
}

export async function updateParticipant(
  token: string,
  participantId: string,
  input: UpdateParticipantInput
): Promise<Participant> {
  const group = await findGroupByToken(token);

  const participant = await participantRepository().findOne({
    where: { id: participantId, groupId: group.id },
  });

  if (!participant) {
    throw new ParticipantNotFoundError(participantId);
  }

  if (input.name !== undefined) {
    await assertNameAvailable(group.id, input.name, participant.id);
    participant.name = input.name;
  }

  if (input.isActive !== undefined) {
    participant.isActive = input.isActive;
  }

  return saveParticipant(participant);
}