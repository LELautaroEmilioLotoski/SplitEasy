import { Router } from "express";
import { createGroupHandler, getGroupHandler } from "../controllers/group.controller";
import { validateBody, validateParams } from "../middlewares/validate";
import { asyncHandler } from "../utils/asyncHandler";
import { createGroupSchema } from "../validators/group.validator";
import { tokenParamSchema } from "../validators/params.validator";
import { participantsRouter } from "./participants.routes";
import { expensesRouter } from "./expense.routes";
import { settlementsRouter } from "./settlements.routes";

export const groupsRouter = Router();

/**
 * @openapi
 * /api/groups:
 *   post:
 *     tags:
 *       - Groups
 *     summary: Crea un nuevo grupo
 *     description: Crea un grupo de gastos compartidos y devuelve su token público para compartir.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateGroupRequest'
 *     responses:
 *       201:
 *         description: Grupo creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CreateGroupResponse'
 *       400:
 *         description: Datos inválidos o JSON malformado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
groupsRouter.post("/", validateBody(createGroupSchema), asyncHandler(createGroupHandler));

/**
 * @openapi
 * /api/groups/{token}:
 *   get:
 *     tags:
 *       - Groups
 *     summary: Obtiene el detalle de un grupo
 *     description: Devuelve la información del grupo, sus participantes, gastos, balances calculados (incluyendo transferencias pagadas) y el estado de liquidación.
 *     parameters:
 *       - $ref: '#/components/parameters/GroupToken'
 *     responses:
 *       200:
 *         description: Detalle del grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetGroupResponse'
 *       400:
 *         description: Token inválido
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
 */
groupsRouter.get("/:token", validateParams(tokenParamSchema), asyncHandler(getGroupHandler));

groupsRouter.use("/:token/participants", participantsRouter);

groupsRouter.use("/:token/expenses", expensesRouter);

groupsRouter.use("/:token/settlements", settlementsRouter);
