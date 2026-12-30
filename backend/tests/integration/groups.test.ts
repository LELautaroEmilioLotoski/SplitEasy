import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { AppDataSource } from "../../src/config/data-source";
import { Group } from "../../src/entities/Group";
import { closeTestDatabase, initTestDatabase, resetDatabase } from "../helpers/database";
import { createTestGroup } from "../helpers/factories";
import { app } from "../../app";

const UNKNOWN_TOKEN = "a".repeat(32);

const countGroups = (): Promise<number> => AppDataSource.getRepository(Group).count();

describe("API de grupos", () => {
  beforeAll(async () => {
    await initTestDatabase();
  });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await closeTestDatabase();
  });

  describe("GET /health", () => {
    it("responde 200 con el estado", async () => {
      const response = await request(app).get("/health");
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ status: "ok" });
    });
  });

  describe("POST /api/groups", () => {
    it("crea un grupo y devuelve el token y el enlace para compartir", async () => {
      const response = await request(app)
        .post("/api/groups")
        .send({ name: "Viaje a Mendoza", description: "Vacaciones de enero" });

      expect(response.status).toBe(201);
      expect(response.body.group).toMatchObject({
        name: "Viaje a Mendoza",
        description: "Vacaciones de enero",
      });
      expect(response.body.group.shareToken).toMatch(/^[A-Za-z0-9_-]{32}$/);
      expect(response.body.shareUrl).toBe(
        `${process.env.FRONTEND_URL}/groups/${response.body.group.shareToken}`
      );
      expect(response.body.participants).toEqual([]);
      expect(response.body.group.id).toBeUndefined();
    });

    it("recorta el nombre y guarda la descripción vacía como null", async () => {
      const response = await request(app).post("/api/groups").send({ name: "  Cena  ", description: "" });

      expect(response.status).toBe(201);
      expect(response.body.group.name).toBe("Cena");
      expect(response.body.group.description).toBeNull();
    });

    it("crea el grupo con sus participantes, en orden y sin espacios sobrantes", async () => {
      const response = await request(app)
        .post("/api/groups")
        .send({ name: "Viaje", participants: ["Ana", "  Bruno  ", "Carla"] });

      expect(response.status).toBe(201);
      expect(response.body.participants.map((p: { name: string }) => p.name)).toEqual(["Ana", "Bruno", "Carla"]);
      expect(response.body.participants.every((p: { isActive: boolean }) => p.isActive)).toBe(true);

      const detail = await request(app).get(`/api/groups/${response.body.group.shareToken}`);
      expect(detail.body.participants.map((p: { name: string }) => p.name)).toEqual(["Ana", "Bruno", "Carla"]);
    });

    it("ignora los campos que el cliente no debe controlar", async () => {
      const response = await request(app)
        .post("/api/groups")
        .send({ name: "Campos extra", shareToken: "hackeado", id: "123" });

      expect(response.status).toBe(201);
      expect(response.body.group.shareToken).not.toBe("hackeado");
    });

    it("genera tokens distintos para dos grupos iguales", async () => {
      const first = await request(app).post("/api/groups").send({ name: "Igual" });
      const second = await request(app).post("/api/groups").send({ name: "Igual" });

      expect(first.body.group.shareToken).not.toBe(second.body.group.shareToken);
      expect(await countGroups()).toBe(2);
    });

    it("guarda texto con comillas, emojis y SQL sin ejecutarlo", async () => {
      const response = await request(app)
        .post("/api/groups")
        .send({ name: "Test'); DROP TABLE groups;-- 🍖 ñandú" });

      expect(response.status).toBe(201);
      expect(await countGroups()).toBe(1);
    });

    const invalidBodies: Array<{ label: string; body: object; path: string }> = [
      { label: "cuerpo vacío", body: {}, path: "name" },
      { label: "nombre vacío", body: { name: "" }, path: "name" },
      { label: "nombre solo espacios", body: { name: "   " }, path: "name" },
      { label: "nombre numérico", body: { name: 123 }, path: "name" },
      { label: "nombre de 101 caracteres", body: { name: "a".repeat(101) }, path: "name" },
      { label: "descripción numérica", body: { name: "x", description: 5 }, path: "description" },
      { label: "descripción de 501 caracteres", body: { name: "x", description: "a".repeat(501) }, path: "description" },
      { label: "participantes que no son una lista", body: { name: "x", participants: "Ana" }, path: "participants" },
      { label: "participante vacío", body: { name: "x", participants: [""] }, path: "participants" },
      { label: "participantes repetidos", body: { name: "x", participants: ["Ana", "ana"] }, path: "participants" },
      { label: "51 participantes", body: { name: "x", participants: Array.from({ length: 51 }, (_, i) => `P${i}`) }, path: "participants" },
    ];

    it.each(invalidBodies)("rechaza con 400: $label", async ({ body, path }) => {
      const response = await request(app).post("/api/groups").send(body);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
      expect(
        response.body.error.details.some((detail: { path: string }) => detail.path.startsWith(path))
      ).toBe(true);
      expect(await countGroups()).toBe(0);
    });

    it("rechaza con 400 INVALID_JSON un JSON mal formado", async () => {
      const response = await request(app)
        .post("/api/groups")
        .set("Content-Type", "application/json")
        .send('{"name": "x"');

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("INVALID_JSON");
    });

    it("rechaza con 400 un cuerpo que no es JSON", async () => {
      const response = await request(app)
        .post("/api/groups")
        .set("Content-Type", "text/plain")
        .send('{"name":"x"}');

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("rechaza con 413 un cuerpo de más de 100 KB", async () => {
      const response = await request(app)
        .post("/api/groups")
        .send({ name: "x", description: "a".repeat(120000) });

      expect(response.status).toBe(413);
      expect(response.body.error.code).toBe("PAYLOAD_TOO_LARGE");
    });
  });

  describe("GET /api/groups/:token", () => {
    it("devuelve el detalle de un grupo recién creado", async () => {
      const { token } = await createTestGroup(["Ana", "Bruno", "Carla"]);
      const response = await request(app).get(`/api/groups/${token}`);

      expect(response.status).toBe(200);
      expect(response.body.group.shareToken).toBe(token);
      expect(response.body.participants).toHaveLength(3);
      expect(response.body.expenses).toEqual([]);
      expect(response.body.totalSpent).toBe(0);
      expect(response.body.settlementStatus).toEqual({ allSettled: true, pendingAmount: 0 });
      expect(response.body.balances).toHaveLength(3);
      expect(response.body.balances.every((b: { status: string }) => b.status === "even")).toBe(true);
    });

    it("responde 404 GROUP_NOT_FOUND con un token inexistente", async () => {
      const response = await request(app).get(`/api/groups/${UNKNOWN_TOKEN}`);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("GROUP_NOT_FOUND");
    });

    it.each([
      { label: "token con espacios", token: "token%20raro" },
      { label: "token de 65 caracteres", token: "a".repeat(65) },
      { label: "token con caracteres especiales", token: "abc%24%25" },
    ])("responde 400 VALIDATION_ERROR con $label", async ({ token }) => {
      const response = await request(app).get(`/api/groups/${token}`);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("rutas inexistentes y CORS", () => {
    it.each([
      { method: "post", path: "/api/inexistente" },
      { method: "get", path: "/api/groups" },
      { method: "get", path: "/nada" },
      { method: "delete", path: "/health" },
    ] as const)("responde 404 NOT_FOUND en $method $path", async ({ method, path }) => {
      const response = await request(app)[method](path);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("solo autoriza el origen del frontend", async () => {
      const response = await request(app).get("/health").set("Origin", "http://sitio-malicioso.com");

      expect(response.headers["access-control-allow-origin"]).toBe(process.env.FRONTEND_URL);
      expect(response.headers["access-control-allow-origin"]).not.toBe("http://sitio-malicioso.com");
    });
  });
});