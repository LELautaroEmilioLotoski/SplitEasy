import { Router } from "express";
import {
  createExpenseHandler,
  deleteExpenseHandler,
  listExpensesHandler,
  updateExpenseHandler,
} from "../controllers/expense.controller";
import { validateBody, validateParams } from "../middlewares/validate";
import { asyncHandler } from "../utils/asyncHandler";
import { createExpenseSchema, updateExpenseSchema } from "../validators/expense.validator";
import { expenseIdParamSchema, tokenParamSchema } from "../validators/params.validator";

export const expensesRouter = Router({ mergeParams: true });

expensesRouter.use(validateParams(tokenParamSchema));

/**
 * @openapi
 * /api/groups/{token}/expenses:
 *   post:
 *     tags:
 *       - Expenses
 *     summary: Crea un gasto en el grupo
 *     description: |
 *       Registra un nuevo gasto y calcula las cuotas según la distribución indicada.
 *       - `distribution.type = "equal"`: reparte el importe en partes iguales entre `participantIds`.
 *       - `distribution.type = "percentage"`: reparte según `shares` (los porcentajes deben sumar 100, con hasta 2 decimales).
 *       El importe (`amount`) se expresa en centavos (entero).
 *     parameters:
 *       - $ref: '#/components/parameters/GroupToken'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateExpenseRequest'
 *           examples:
 *             equal:
 *               summary: División equitativa
 *               value:
 *                 description: "Cena"
 *                 amount: 3000
 *                 payerId: "3fa85f64-5717-4562-b3fc-2c963f66afa6"
 *                 category: "Comida"
 *                 expenseDate: "2026-04-15"
 *                 distribution:
 *                   type: "equal"
 *                   participantIds:
 *                     - "3fa85f64-5717-4562-b3fc-2c963f66afa6"
 *                     - "7c9e6679-7425-40de-944b-e07fc1f90ae7"
 *             percentage:
 *               summary: División por porcentajes
 *               value:
 *                 description: "Hotel"
 *                 amount: 10000
 *                 payerId: "3fa85f64-5717-4562-b3fc-2c963f66afa6"
 *                 expenseDate: "2026-04-15"
 *                 distribution:
 *                   type: "percentage"
 *                   shares:
 *                     - participantId: "3fa85f64-5717-4562-b3fc-2c963f66afa6"
 *                       percentage: 70
 *                     - participantId: "7c9e6679-7425-40de-944b-e07fc1f90ae7"
 *                       percentage: 30
 *     responses:
 *       201:
 *         description: Gasto creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ExpenseResponse'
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
 *       422:
 *         description: Regla de negocio no cumplida (participante fuera del grupo, inactivo o distribución inválida)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
expensesRouter.post("/", validateBody(createExpenseSchema), asyncHandler(createExpenseHandler));

/**
 * @openapi
 * /api/groups/{token}/expenses:
 *   get:
 *     tags:
 *       - Expenses
 *     summary: Lista los gastos del grupo
 *     description: Devuelve todos los gastos del grupo, ordenados por fecha de gasto (descendente) y creación.
 *     parameters:
 *       - $ref: '#/components/parameters/GroupToken'
 *     responses:
 *       200:
 *         description: Lista de gastos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ExpenseListResponse'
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
expensesRouter.get("/", asyncHandler(listExpensesHandler));

/**
 * @openapi
 * /api/groups/{token}/expenses/{id}:
 *   patch:
 *     tags:
 *       - Expenses
 *     summary: Actualiza un gasto
 *     description: |
 *       Modifica un gasto existente. Debe enviarse al menos un campo.
 *       Si se cambia `amount` o `distribution`, se recalculan las cuotas; si solo se cambia `amount`,
 *       se reutiliza la distribución actual.
 *     parameters:
 *       - $ref: '#/components/parameters/GroupToken'
 *       - $ref: '#/components/parameters/ExpenseId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateExpenseRequest'
 *     responses:
 *       200:
 *         description: Gasto actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ExpenseResponse'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       404:
 *         description: Grupo o gasto no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       422:
 *         description: Regla de negocio no cumplida (participante fuera del grupo, inactivo o distribución inválida)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
expensesRouter.patch(
  "/:id",
  validateParams(expenseIdParamSchema),
  validateBody(updateExpenseSchema),
  asyncHandler(updateExpenseHandler)
);

/**
 * @openapi
 * /api/groups/{token}/expenses/{id}:
 *   delete:
 *     tags:
 *       - Expenses
 *     summary: Elimina un gasto
 *     description: Elimina un gasto del grupo.
 *     parameters:
 *       - $ref: '#/components/parameters/GroupToken'
 *       - $ref: '#/components/parameters/ExpenseId'
 *     responses:
 *       204:
 *         description: Gasto eliminado correctamente
 *       400:
 *         description: Parámetros inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       404:
 *         description: Grupo o gasto no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
expensesRouter.delete(
  "/:id",
  validateParams(expenseIdParamSchema),
  asyncHandler(deleteExpenseHandler)
);