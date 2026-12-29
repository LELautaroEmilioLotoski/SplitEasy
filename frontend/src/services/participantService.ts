import type { ParticipantResponse, UpdateParticipantInput } from "../types/group";
import { apiRequest } from "./ApiClient";


export function addParticipant(token: string, name: string): Promise<ParticipantResponse> {
  return apiRequest<ParticipantResponse>(`/api/groups/${encodeURIComponent(token)}/participants`, {
    method: "POST",
    body: { name },
  });
}

export function updateParticipant(
  token: string,
  participantId: string,
  input: UpdateParticipantInput
): Promise<ParticipantResponse> {
  return apiRequest<ParticipantResponse>(
    `/api/groups/${encodeURIComponent(token)}/participants/${encodeURIComponent(participantId)}`,
    { method: "PATCH", body: input }
  );
}