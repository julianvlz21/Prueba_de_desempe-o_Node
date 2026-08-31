import { Router } from "express";
import { createRequest, getRequests, getHistory, getRequestsByClinic, getRequestById, updateStatus, annulRequest } from "../controllers/supplyRequest.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

/**
 * @swagger
 * /api/requests:
 *   post:
 *     summary: Crear solicitud de abastecimiento (gestor y administrador)
 *     description: Valida clínica, medicamento, almacén existentes, quantity>0 y stock suficiente. Decrementa inventario en transacción.
 *     tags: [Requests]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [clinicId, medicationId, warehouseId, quantity]
 *             properties:
 *               clinicId: { type: integer, example: 1 }
 *               medicationId: { type: integer, example: 2 }
 *               warehouseId: { type: integer, example: 2 }
 *               quantity: { type: integer, example: 50, description: "Entero >0" }
 *               observaciones: { type: string, example: "Urgente" }
 *     responses:
 *       201: { description: Solicitud creada en estado pendiente }
 *       400: { description: Datos inválidos / quantity <=0 / stock insuficiente }
 *       401: { description: No autenticado }
 *       403: { description: Rol no autorizado }
 *       404: { description: Clínica/medicamento/almacén/inventario no existe }
 */
router.post("/requests", authMiddleware, authorizeRoles("administrador", "gestor_solicitudes"), createRequest);

/**
 * @swagger
 * /api/requests:
 *   get:
 *     summary: Listar solicitudes activas (autenticado, excluye anuladas por defecto)
 *     tags: [Requests]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: clinicId, schema: { type: integer } }
 *       - { in: query, name: warehouseId, schema: { type: integer } }
 *       - { in: query, name: status, schema: { type: string, enum: [pendiente, aprobada, rechazada, en_transito, entregada, cancelada, anulada] } }
 *       - { in: query, name: page, schema: { type: integer } }
 *       - { in: query, name: limit, schema: { type: integer } }
 *       - { in: query, name: includeAnuladas, schema: { type: boolean } }
 *     responses:
 *       200: { description: Lista paginada }
 *       401: { description: No autenticado }
 */
router.get("/requests", authMiddleware, getRequests);

/**
 * @swagger
 * /api/requests/history:
 *   get:
 *     summary: Historial completo de solicitudes (autenticado)
 *     tags: [Requests]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: page, schema: { type: integer } }
 *       - { in: query, name: limit, schema: { type: integer } }
 *     responses:
 *       200: { description: Historial paginado }
 *       401: { description: No autenticado }
 */
router.get("/requests/history", authMiddleware, getHistory);

/**
 * @swagger
 * /api/requests/clinic/{clinicId}:
 *   get:
 *     summary: Historial de solicitudes por clínica (autenticado)
 *     tags: [Requests]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: clinicId, required: true, schema: { type: integer } }
 *       - { in: query, name: page, schema: { type: integer } }
 *       - { in: query, name: limit, schema: { type: integer } }
 *       - { in: query, name: includeAnuladas, schema: { type: boolean } }
 *     responses:
 *       200: { description: Solicitudes por clínica }
 *       401: { description: No autenticado }
 *       404: { description: Clínica no existe }
 */
router.get("/requests/clinic/:clinicId", authMiddleware, getRequestsByClinic);

/**
 * @swagger
 * /api/requests/{id}:
 *   get:
 *     summary: Obtener solicitud por id (autenticado)
 *     tags: [Requests]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: Solicitud encontrada }
 *       401: { description: No autenticado }
 *       404: { description: No encontrada }
 */
router.get("/requests/:id", authMiddleware, getRequestById);

/**
 * @swagger
 * /api/requests/{id}/status:
 *   patch:
 *     summary: Actualizar estado de solicitud (gestor y administrador)
 *     description: Valida transición permitida según ALLOWED_STATUS_TRANSITIONS. Anulada con reabono condicional si viene de pendiente/aprobada.
 *     tags: [Requests]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [pendiente, aprobada, rechazada, en_transito, entregada, cancelada, anulada], example: "aprobada" }
 *               observaciones: { type: string, example: "Aprobado por supervisor" }
 *     responses:
 *       200: { description: Estado actualizado }
 *       400: { description: Transición no permitida o estado inválido }
 *       401: { description: No autenticado }
 *       403: { description: Rol no autorizado }
 *       404: { description: No encontrada }
 */
router.patch("/requests/:id/status", authMiddleware, authorizeRoles("administrador", "gestor_solicitudes"), updateStatus);

/**
 * @swagger
 * /api/requests/{id}:
 *   delete:
 *     summary: Anular solicitud (gestor y administrador) -> status='anulada' con reabono condicional
 *     tags: [Requests]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: Solicitud anulada }
 *       400: { description: Ya anulada o transición no permitida }
 *       401: { description: No autenticado }
 *       403: { description: Rol no autorizado }
 *       404: { description: No encontrada }
 */
router.delete("/requests/:id", authMiddleware, authorizeRoles("administrador", "gestor_solicitudes"), annulRequest);

export default router;
