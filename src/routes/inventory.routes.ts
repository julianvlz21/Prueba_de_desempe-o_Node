import { Router } from "express";
import { createInventory, getInventories, getInventoryById, adjustStock, deleteInventory } from "../controllers/inventory.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

/**
 * @swagger
 * /api/inventories:
 *   post:
 *     summary: Crear inventario (solo administrador) - stock inicial por almacén/medicamento
 *     tags: [Inventories]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [warehouseId, medicationId]
 *             properties:
 *               warehouseId: { type: integer, example: 2 }
 *               medicationId: { type: integer, example: 2 }
 *               stock: { type: integer, example: 100, description: "Stock inicial >=0, default 0" }
 *               lote: { type: string, example: "L001" }
 *               fechaVencimiento: { type: string, format: date, example: "2026-12-31" }
 *     responses:
 *       201: { description: Inventario creado }
 *       400: { description: Datos inválidos / stock negativo }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 *       404: { description: Almacén o medicamento no existe / eliminado }
 *       409: { description: Ya existe inventario para ese almacén+medicamento }
 */
router.post("/inventories", authMiddleware, authorizeRoles("administrador"), createInventory);

/**
 * @swagger
 * /api/inventories:
 *   get:
 *     summary: Listar inventarios (autenticado) con filtros opcionales
 *     tags: [Inventories]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: warehouseId, schema: { type: integer } }
 *       - { in: query, name: medicationId, schema: { type: integer } }
 *       - { in: query, name: page, schema: { type: integer } }
 *       - { in: query, name: limit, schema: { type: integer } }
 *     responses:
 *       200: { description: Lista paginada con warehouse y medication poblados }
 *       401: { description: No autenticado }
 */
router.get("/inventories", authMiddleware, getInventories);

/**
 * @swagger
 * /api/inventories/{id}:
 *   get:
 *     summary: Obtener inventario por id (autenticado)
 *     tags: [Inventories]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: Inventario encontrado }
 *       401: { description: No autenticado }
 *       404: { description: No encontrado }
 */
router.get("/inventories/:id", authMiddleware, getInventoryById);

/**
 * @swagger
 * /api/inventories/{id}:
 *   patch:
 *     summary: Ajuste incremental de stock con delta (solo administrador) - mundo real
 *     description: Suma delta al stock actual (ej. delta +50 entrada, -20 salida). Valida stock+delta >=0.
 *     tags: [Inventories]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [delta]
 *             properties:
 *               delta: { type: integer, example: 50, description: "Incremento, ej. 50 o -20, no 0" }
 *               lote: { type: string, example: "L002" }
 *               fechaVencimiento: { type: string, format: date, example: "2027-01-31" }
 *     responses:
 *       200: { description: Stock ajustado }
 *       400: { description: Delta inválido / stock insuficiente / delta 0 }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 *       404: { description: No encontrado }
 */
router.patch("/inventories/:id", authMiddleware, authorizeRoles("administrador"), adjustStock);

/**
 * @swagger
 * /api/inventories/{id}:
 *   delete:
 *     summary: Eliminar inventario (solo administrador)
 *     tags: [Inventories]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: Eliminado }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 *       404: { description: No encontrado }
 */
router.delete("/inventories/:id", authMiddleware, authorizeRoles("administrador"), deleteInventory);

export default router;
