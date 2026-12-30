import request from "supertest";
import { app } from "../../app";

export interface TestGroup {
  token: string;
  ids: Record<string, string>;
}

export async function createTestGroup(participantNames: string[] = []): Promise<TestGroup> {
  const response = await request(app)
    .post("/api/groups")
    .send({ name: "Grupo de prueba", participants: participantNames });

  if (response.status !== 201) {
    throw new Error(`No se pudo crear el grupo de prueba: ${response.status} ${JSON.stringify(response.body)}`);
  }

  const participants = response.body.participants as Array<{ id: string; name: string }>;

  return {
    token: response.body.group.shareToken as string,
    ids: Object.fromEntries(participants.map((participant) => [participant.name, participant.id])),
  };
}