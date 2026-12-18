import { Router } from "express";
import {
  getSettlementsHandler,
  updateSettlementHandler,
} from "../controllers/settlement.controller";
import { validateBody, validateParams } from "../middlewares/validate";
import { asyncHandler } from "../utils/asyncHandler";
import { settlementIdParamSchema, tokenParamSchema } from "../validators/params.validator";
import { updateSettlementSchema } from "../validators/settlement.validator";

export const settlementsRouter = Router({ mergeParams: true });

settlementsRouter.use(validateParams(tokenParamSchema));

/**
 * @openapi
 * /api/groups/{token}/settlements:
 *   get:
 *     tags:
 *       - Settlements
 *     summary: Obtiene las transferencias sugeridas para saldar deudas
 *     description: |
 *       Calcula el estado de cuentas del grupo (considerando gastos y transferencias ya pagadas) y devuelve
 *       las transferencias necesarias para saldar las deudas pendientes. Las transferencias pendientes se
 *       regeneran automáticamente cuando los saldos cambian; las ya marcadas como pagadas se conservan.
 *     parameters:
 *       - $ref: '#/components/parameters/GroupToken'
 *     responses:
 *       200:
 *         description: Lista de transferencias y resumen de liquidación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SettlementsResponse'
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
settlementsRouter.get("/", asyncHandler(getSettlementsHandler));

/**
 * @openapi
 * /api/groups/{token}/settlements/{id}:
 *   patch:
 *     tags:
 *       - Settlements
 *     summary: Marca una transferencia como pagada o pendiente
 *     description: Actualiza el estado de pago de una transferencia y devuelve el listado actualizado de transferencias.
 *     parameters:
 *       - $ref: '#/components/parameters/GroupToken'
 *       - $ref: '#/components/parameters/SettlementId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateSettlementRequest'
 *     responses:
 *       200:
 *         description: Transferencia actualizada y estado de liquidación recalculado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SettlementsResponse'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       404:
 *         description: Grupo o transferencia no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
settlementsRouter.patch(
  "/:id",
  validateParams(settlementIdParamSchema),
  validateBody(updateSettlementSchema),
  asyncHandler(updateSettlementHandler)
);