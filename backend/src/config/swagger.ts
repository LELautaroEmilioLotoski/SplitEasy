import swaggerJsdoc from "swagger-jsdoc";

const serverUrl = process.env.API_URL ?? `http://localhost:${process.env.PORT ?? 3000}`;

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.3",
    info: {
      title: "SplitEasy API",
      version: "1.0.0",
      description:
        "API para gestionar grupos de gastos compartidos. Permite crear grupos, consultar su detalle, administrar participantes, registrar gastos (distribución equitativa o por porcentajes) y calcular/gestionar transferencias de liquidación.",
    },
    servers: [
      {
        url: serverUrl,
        description: "Servidor actual",
      },
    ],
    tags: [
      { name: "Health", description: "Estado del servicio" },
      { name: "Groups", description: "Gestión de grupos" },
      { name: "Participants", description: "Gestión de participantes de un grupo" },
      { name: "Expenses", description: "Gestión de gastos de un grupo" },
      { name: "Settlements", description: "Cálculo y seguimiento de transferencias para saldar deudas" },
    ],
    components: {
      schemas: {
        ErrorResponse: {
          type: "object",
          properties: {
            error: {
              type: "object",
              properties: {
                code: { type: "string", example: "VALIDATION_ERROR", description: "Código de error de la aplicación" },
                message: { type: "string", example: "Datos inválidos" },
                details: { description: "Detalles adicionales del error (opcional)", nullable: true },
              },
              required: ["code", "message"],
            },
          },
          required: ["error"],
        },
        ValidationErrorResponse: {
          allOf: [
            { $ref: "#/components/schemas/ErrorResponse" },
            {
              example: {
                error: {
                  code: "VALIDATION_ERROR",
                  message: "Datos inválidos",
                  details: [{ path: "name", message: "El nombre es obligatorio" }],
                },
              },
            },
          ],
        },
        GroupSummary: {
          type: "object",
          properties: {
            name: { type: "string", example: "Viaje a la costa" },
            description: { type: "string", nullable: true, example: "Gastos del finde" },
            shareToken: { type: "string", example: "abc123DEF456_-xyz", description: "Token público para acceder al grupo" },
            createdAt: { type: "string", format: "date-time", example: "2026-04-15T12:00:00.000Z" },
          },
          required: ["name", "description", "shareToken", "createdAt"],
        },
        GroupDetail: {
          type: "object",
          properties: {
            name: { type: "string", example: "Viaje a la costa" },
            description: { type: "string", nullable: true, example: "Gastos del finde" },
            shareToken: { type: "string", example: "abc123DEF456_-xyz" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
          required: ["name", "description", "shareToken", "createdAt", "updatedAt"],
        },
        Participant: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid", example: "3fa85f64-5717-4562-b3fc-2c963f66afa6" },
            name: { type: "string", example: "Ana" },
            isActive: { type: "boolean", example: true },
            createdAt: { type: "string", format: "date-time" },
          },
          required: ["id", "name", "isActive", "createdAt"],
        },
        ExpenseShare: {
          type: "object",
          properties: {
            participantId: { type: "string", format: "uuid" },
            name: { type: "string", example: "Ana", description: "Nombre del participante en la cuota" },
            percentage: {
              type: "number",
              nullable: true,
              example: 50,
              description: "Porcentaje asignado (null cuando la distribución es equitativa)",
            },
            shareAmount: { type: "integer", example: 1500, description: "Monto asignado en centavos" },
          },
          required: ["participantId", "name", "percentage", "shareAmount"],
        },
        ExpensePayer: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string", example: "Ana" },
          },
          required: ["id", "name"],
        },
        Expense: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            description: { type: "string", example: "Cena" },
            amount: { type: "integer", example: 3000, description: "Importe total en centavos (entero)" },
            category: { type: "string", example: "general" },
            expenseDate: { type: "string", format: "date", example: "2026-04-15" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
            payer: { $ref: "#/components/schemas/ExpensePayer" },
            shares: { type: "array", items: { $ref: "#/components/schemas/ExpenseShare" } },
          },
          required: ["id", "description", "amount", "category", "expenseDate", "createdAt", "updatedAt", "payer", "shares"],
        },
        ParticipantBalance: {
          type: "object",
          properties: {
            participantId: { type: "string", format: "uuid" },
            name: { type: "string", example: "Ana" },
            paid: { type: "integer", example: 3000, description: "Total pagado en gastos (centavos)" },
            owed: { type: "integer", example: 1500, description: "Total que le correspondía pagar (centavos)" },
            balance: { type: "integer", example: 1500, description: "Saldo neto = paid - owed (centavos)" },
            settledOut: { type: "integer", example: 0, description: "Total transferido a otros (pagos marcados como pagados, centavos)" },
            settledIn: { type: "integer", example: 0, description: "Total recibido de otros (pagos marcados como pagados, centavos)" },
            remaining: { type: "integer", example: 1500, description: "Saldo pendiente tras transferencias pagadas = balance + settledOut - settledIn" },
            status: {
              type: "string",
              enum: ["creditor", "debtor", "even"],
              example: "creditor",
              description: "creditor: le deben; debtor: debe; even: saldado",
            },
          },
          required: ["participantId", "name", "paid", "owed", "balance", "settledOut", "settledIn", "remaining", "status"],
        },
        SettlementStatus: {
          type: "object",
          properties: {
            allSettled: { type: "boolean", example: false, description: "Indica si no quedan montos pendientes" },
            pendingAmount: { type: "integer", example: 1500, description: "Monto total pendiente de liquidar (centavos)" },
          },
          required: ["allSettled", "pendingAmount"],
        },
        CreateGroupRequest: {
          type: "object",
          properties: {
            name: { type: "string", minLength: 1, maxLength: 100, example: "Viaje a la costa", description: "Nombre del grupo" },
            description: { type: "string", maxLength: 500, example: "Gastos del finde", description: "Descripción opcional del grupo" },
          },
          required: ["name"],
        },
        CreateGroupResponse: {
          type: "object",
          properties: {
            group: { $ref: "#/components/schemas/GroupSummary" },
            shareUrl: { type: "string", example: "https://app.spliteasy.com/groups/abc123DEF456_-xyz" },
          },
          required: ["group", "shareUrl"],
        },
        GetGroupResponse: {
          type: "object",
          properties: {
            group: { $ref: "#/components/schemas/GroupDetail" },
            participants: { type: "array", items: { $ref: "#/components/schemas/Participant" } },
            expenses: { type: "array", items: { $ref: "#/components/schemas/Expense" } },
            balances: { type: "array", items: { $ref: "#/components/schemas/ParticipantBalance" } },
            totalSpent: { type: "integer", example: 4500, description: "Total gastado en centavos" },
            settlementStatus: { $ref: "#/components/schemas/SettlementStatus" },
          },
          required: ["group", "participants", "expenses", "balances", "totalSpent", "settlementStatus"],
        },
        CreateParticipantRequest: {
          type: "object",
          properties: {
            name: { type: "string", minLength: 1, maxLength: 60, example: "Ana", description: "Nombre del participante" },
          },
          required: ["name"],
        },
        UpdateParticipantRequest: {
          type: "object",
          description: "Debe incluir al menos un campo para modificar.",
          properties: {
            name: { type: "string", minLength: 1, maxLength: 60, example: "Ana María", description: "Nuevo nombre del participante" },
            isActive: { type: "boolean", example: false, description: "Indica si el participante está activo" },
          },
        },
        ParticipantResponse: {
          type: "object",
          properties: { participant: { $ref: "#/components/schemas/Participant" } },
          required: ["participant"],
        },
        HealthResponse: {
          type: "object",
          properties: { status: { type: "string", example: "ok" } },
          required: ["status"],
        },
        EqualDistribution: {
          type: "object",
          description: "Distribución equitativa entre los participantes indicados.",
          properties: {
            type: { type: "string", enum: ["equal"] },
            participantIds: {
              type: "array",
              minItems: 1,
              maxItems: 50,
              items: { type: "string", format: "uuid" },
              description: "IDs de los participantes entre los que se divide el gasto",
            },
          },
          required: ["type", "participantIds"],
        },
        PercentageDistribution: {
          type: "object",
          description: "Distribución por porcentajes (deben sumar 100, hasta 2 decimales).",
          properties: {
            type: { type: "string", enum: ["percentage"] },
            shares: {
              type: "array",
              minItems: 1,
              maxItems: 50,
              items: {
                type: "object",
                properties: {
                  participantId: { type: "string", format: "uuid" },
                  percentage: { type: "number", exclusiveMinimum: 0, maximum: 100, example: 50, description: "Porcentaje asignado (hasta 2 decimales)" },
                },
                required: ["participantId", "percentage"],
              },
            },
          },
          required: ["type", "shares"],
        },
        Distribution: {
          description: "Cómo se reparte el gasto entre participantes.",
          oneOf: [
            { $ref: "#/components/schemas/EqualDistribution" },
            { $ref: "#/components/schemas/PercentageDistribution" },
          ],
          discriminator: {
            propertyName: "type",
            mapping: {
              equal: "#/components/schemas/EqualDistribution",
              percentage: "#/components/schemas/PercentageDistribution",
            },
          },
        },
        CreateExpenseRequest: {
          type: "object",
          properties: {
            description: { type: "string", minLength: 1, maxLength: 200, example: "Cena", description: "Descripción del gasto" },
            amount: { type: "integer", minimum: 1, example: 3000, description: "Importe en centavos (entero, mayor a 0). Ej: 3000 = $30.00" },
            payerId: { type: "string", format: "uuid", description: "ID del participante que pagó" },
            category: { type: "string", maxLength: 50, example: "Comida", description: "Categoría opcional (por defecto 'general')" },
            expenseDate: { type: "string", format: "date", example: "2026-04-15", description: "Fecha del gasto (AAAA-MM-DD)" },
            distribution: { $ref: "#/components/schemas/Distribution" },
          },
          required: ["description", "amount", "payerId", "expenseDate", "distribution"],
        },
        UpdateExpenseRequest: {
          type: "object",
          description: "Debe incluir al menos un campo para modificar. Si se cambia amount o distribution, se recalculan las cuotas.",
          properties: {
            description: { type: "string", minLength: 1, maxLength: 200, example: "Cena y postre" },
            amount: { type: "integer", minimum: 1, example: 3500, description: "Importe en centavos" },
            payerId: { type: "string", format: "uuid" },
            category: { type: "string", maxLength: 50, example: "Comida" },
            expenseDate: { type: "string", format: "date", example: "2026-04-16" },
            distribution: { $ref: "#/components/schemas/Distribution" },
          },
        },
        ExpenseResponse: {
          type: "object",
          properties: { expense: { $ref: "#/components/schemas/Expense" } },
          required: ["expense"],
        },
        ExpenseListResponse: {
          type: "object",
          properties: { expenses: { type: "array", items: { $ref: "#/components/schemas/Expense" } } },
          required: ["expenses"],
        },
        SettlementParty: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string", example: "Ana" },
          },
          required: ["id", "name"],
        },
        Settlement: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            from: { $ref: "#/components/schemas/SettlementParty", description: "Quien debe pagar" },
            to: { $ref: "#/components/schemas/SettlementParty", description: "Quien recibe el pago" },
            amount: { type: "integer", example: 1500, description: "Monto a transferir en centavos" },
            isPaid: { type: "boolean", example: false },
            paidAt: { type: "string", format: "date-time", nullable: true, example: null },
            createdAt: { type: "string", format: "date-time" },
          },
          required: ["id", "from", "to", "amount", "isPaid", "paidAt", "createdAt"],
        },
        SettlementSummary: {
          type: "object",
          properties: {
            allSettled: { type: "boolean", example: false },
            pendingAmount: { type: "integer", example: 1500, description: "Monto pendiente total en centavos" },
            pendingCount: { type: "integer", example: 1, description: "Cantidad de transferencias pendientes" },
            paidCount: { type: "integer", example: 0, description: "Cantidad de transferencias pagadas" },
          },
          required: ["allSettled", "pendingAmount", "pendingCount", "paidCount"],
        },
        SettlementsResponse: {
          type: "object",
          properties: {
            settlements: { type: "array", items: { $ref: "#/components/schemas/Settlement" } },
            summary: { $ref: "#/components/schemas/SettlementSummary" },
          },
          required: ["settlements", "summary"],
        },
        UpdateSettlementRequest: {
          type: "object",
          properties: {
            isPaid: { type: "boolean", example: true, description: "Marca la transferencia como pagada o pendiente" },
          },
          required: ["isPaid"],
        },
      },
      parameters: {
        GroupToken: {
          name: "token",
          in: "path",
          required: true,
          description: "Token público del grupo",
          schema: { type: "string", minLength: 1, maxLength: 64, pattern: "^[A-Za-z0-9_-]+$" },
          example: "abc123DEF456_-xyz",
        },
        ParticipantId: {
          name: "id",
          in: "path",
          required: true,
          description: "ID UUID del participante",
          schema: { type: "string", format: "uuid" },
          example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
        },
        ExpenseId: {
          name: "id",
          in: "path",
          required: true,
          description: "ID UUID del gasto",
          schema: { type: "string", format: "uuid" },
          example: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
        },
        SettlementId: {
          name: "id",
          in: "path",
          required: true,
          description: "ID UUID de la transferencia",
          schema: { type: "string", format: "uuid" },
          example: "4f8e2b1a-6d3c-4a9f-8b2e-1c2d3e4f5a6b",
        },
      },
    },
  },
  apis: ["./app.ts", "./src/routes/*.ts", "./src/routes/**/*.ts"],
});
