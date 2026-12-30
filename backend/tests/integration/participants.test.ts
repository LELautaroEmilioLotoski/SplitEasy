import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AppDataSource } from "../../src/config/data-source";
import { Participant } from "../../src/entities/Participant";
import { closeTestDatabase, initTestDatabase, resetDatabase } from "../helpers/database";
import { createTestGroup } from "../helpers/factories";
import { app } from "../../app";

const UNKNOWN_TOKEN = "a".repeat(32);
const UNKNOWN_UUID = "00000000-0000-4000-8000-000000000000";

const countParticipants = (): Promise<number> => AppDataSource.getRepository(Participant).count();

describe("API de participantes", () => {
  beforeAll(async () => {
    await initTestDatabase();
  });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await closeTestDatabase();
  });

  describe("POST /api/groups/:token/participants", () => {
    it("agrega un participante activo y recorta el nombre", async () => {
      const { token } = await createTestGroup();
      const response = await request(app)
        .post(`/api/groups/${token}/participants`)
        .send({ name: "  Diego  " });

      expect(response.status).toBe(201);
      expect(response.body.participant).toMatchObject({ name: "Diego", isActive: true });
      expect(response.body.participant.id).toBeDefined();
    });

    it.each(["Ana", "ana", "  ANA  "])("rechaza con 409 el nombre repetido %j", async (name) => {
      const { token } = await createTestGroup(["Ana"]);
      const response = await request(app).post(`/api/groups/${token}/participants`).send({ name });

      expect(response.status).toBe(409);
      expect(response.body.error.code).toBe("PARTICIPANT_DUPLICATED");
      expect(await countParticipants()).toBe(1);
    });

    it("permite el mismo nombre en otro grupo", async () => {
      await createTestGroup(["Ana"]);
      const other = await createTestGroup();
      const response = await request(app).post(`/api/groups/${other.token}/participants`).send({ name: "Ana" });

      expect(response.status).toBe(201);
    });

    it("solo crea uno cuando llegan 5 pedidos simultáneos con el mismo nombre", async () => {
      const { token } = await createTestGroup();
      const responses = await Promise.all(
        Array.from({ length: 5 }, () => request(app).post(`/api/groups/${token}/participants`).send({ name: "Eva" }))
      );
      const statuses = responses.map((response) => response.status).sort();

      expect(statuses).toEqual([201, 409, 409, 409, 409]);
      expect(await countParticipants()).toBe(1);
    });

    const invalidBodies: Array<{ label: string; body: object }> = [
      { label: "cuerpo vacío", body: {} },
      { label: "nombre vacío", body: { name: "" } },
      { label: "nombre solo espacios", body: { name: "   " } },
      { label: "nombre numérico", body: { name: 5 } },
      { label: "nombre de 61 caracteres", body: { name: "a".repeat(61) } },
      { label: "nombre con carácter nulo", body: { name: "a\u0000b" } },
    ];

    it.each(invalidBodies)("rechaza con 400: $label", async ({ body }) => {
      const { token } = await createTestGroup();
      const response = await request(app).post(`/api/groups/${token}/participants`).send(body);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
      expect(await countParticipants()).toBe(0);
    });

    it("responde 404 GROUP_NOT_FOUND con un grupo inexistente", async () => {
      const response = await request(app)
        .post(`/api/groups/${UNKNOWN_TOKEN}/participants`)
        .send({ name: "Ana" });

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("GROUP_NOT_FOUND");
    });

    it("responde 400 con un token de formato inválido", async () => {
      const response = await request(app).post("/api/groups/token%20raro/participants").send({ name: "Ana" });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("PATCH /api/groups/:token/participants/:id", () => {
    it("desactiva y reactiva a un participante", async () => {
      const { token, ids } = await createTestGroup(["Ana", "Bruno"]);
      const url = `/api/groups/${token}/participants/${ids.Ana}`;

      const deactivated = await request(app).patch(url).send({ isActive: false });
      expect(deactivated.status).toBe(200);
      expect(deactivated.body.participant.isActive).toBe(false);

      const detail = await request(app).get(`/api/groups/${token}`);
      const ana = detail.body.participants.find((p: { name: string }) => p.name === "Ana");
      expect(ana.isActive).toBe(false);

      const reactivated = await request(app).patch(url).send({ isActive: true });
      expect(reactivated.body.participant.isActive).toBe(true);
    });

    it("renombra a un participante", async () => {
      const { token, ids } = await createTestGroup(["Ana"]);
      const response = await request(app)
        .patch(`/api/groups/${token}/participants/${ids.Ana}`)
        .send({ name: "Ana María" });

      expect(response.status).toBe(200);
      expect(response.body.participant.name).toBe("Ana María");
    });

    it("permite cambiar solo las mayúsculas del propio nombre", async () => {
      const { token, ids } = await createTestGroup(["Ana"]);
      const response = await request(app)
        .patch(`/api/groups/${token}/participants/${ids.Ana}`)
        .send({ name: "ANA" });

      expect(response.status).toBe(200);
      expect(response.body.participant.name).toBe("ANA");
    });

    it("rechaza con 409 renombrar a un nombre que ya existe, sin distinguir mayúsculas", async () => {
      const { token, ids } = await createTestGroup(["Ana", "Bruno"]);
      const response = await request(app)
        .patch(`/api/groups/${token}/participants/${ids.Ana}`)
        .send({ name: "bruno" });

      expect(response.status).toBe(409);
      expect(response.body.error.code).toBe("PARTICIPANT_DUPLICATED");
    });

    it.each([
      { label: "cuerpo vacío", body: {} },
      { label: "isActive como texto", body: { isActive: "si" } },
      { label: "name vacío", body: { name: "" } },
      { label: "isActive válido con name solo espacios", body: { isActive: false, name: "   " } },
    ])("rechaza con 400: $label", async ({ body }) => {
      const { token, ids } = await createTestGroup(["Ana"]);
      const response = await request(app).patch(`/api/groups/${token}/participants/${ids.Ana}`).send(body);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("responde 400 con un id que no es uuid", async () => {
      const { token } = await createTestGroup(["Ana"]);
      const response = await request(app)
        .patch(`/api/groups/${token}/participants/no-es-uuid`)
        .send({ isActive: false });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("responde 404 PARTICIPANT_NOT_FOUND con un uuid inexistente", async () => {
      const { token } = await createTestGroup(["Ana"]);
      const response = await request(app)
        .patch(`/api/groups/${token}/participants/${UNKNOWN_UUID}`)
        .send({ isActive: false });

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("PARTICIPANT_NOT_FOUND");
    });

    it("no permite tocar a un participante desde otro grupo", async () => {
      const first = await createTestGroup(["Ana"]);
      const second = await createTestGroup(["Bruno"]);
      const response = await request(app)
        .patch(`/api/groups/${second.token}/participants/${first.ids.Ana}`)
        .send({ isActive: false });

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("PARTICIPANT_NOT_FOUND");
    });

    it("responde 404 GROUP_NOT_FOUND con un grupo inexistente", async () => {
      const response = await request(app)
        .patch(`/api/groups/${UNKNOWN_TOKEN}/participants/${UNKNOWN_UUID}`)
        .send({ isActive: false });

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("GROUP_NOT_FOUND");
    });
  });
});