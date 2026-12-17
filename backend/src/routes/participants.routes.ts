import { Router } from "express";
import {
  createParticipantHandler,
  updateParticipantHandler,
} from "../controllers/participant.controller";
import { validateBody, validateParams } from "../middlewares/validate";
import { asyncHandler } from "../utils/asyncHandler";
import { participantIdParamSchema, tokenParamSchema } from "../validators/params.validator";
import {
  createParticipantSchema,
  updateParticipantSchema,
} from "../validators/participant.validator";

export const participantsRouter = Router({ mergeParams: true });

participantsRouter.use(validateParams(tokenParamSchema));

/**
 * @openapi
 * /api/groups/{token}/participants:
 *   post:
 *     tags:
 *       - Participants
 *     summary: Crea un participante en un grupo
 *     description: Agrega un nuevo participante al grupo identificado por el token.
 *     parameters:
 *       - $ref: '#/components/parameters/GroupToken'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateParticipantRequest'
 *     responses:
 *       201:
 *         description: Participante creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ParticipantResponse'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       404:
 *         description: Grupo no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Ya existe un participante con ese nombre en el grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
participantsRouter.post(
  "/",
  validateBody(createParticipantSchema),
  asyncHandler(createParticipantHandler)
);

/**
 * @openapi
 * /api/groups/{token}/participants/{id}:
 *   patch:
 *     tags:
 *       - Participants
 *     summary: Actualiza un participante
 *     description: Modifica el nombre y/o el estado activo de un participante del grupo. Debe enviarse al menos un campo.
 *     parameters:
 *       - $ref: '#/components/parameters/GroupToken'
 *       - $ref: '#/components/parameters/ParticipantId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateParticipantRequest'
 *     responses:
 *       200:
 *         description: Participante actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ParticipantResponse'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       404:
 *         description: Grupo o participante no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Ya existe un participante con ese nombre en el grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
participantsRouter.patch(
  "/:id",
  validateParams(participantIdParamSchema),
  validateBody(updateParticipantSchema),
  asyncHandler(updateParticipantHandler)
);