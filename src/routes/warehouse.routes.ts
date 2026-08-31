import { Router } from "express";
import { createWarehouse, getWarehouses, getWarehouseById, updateWarehouse, deleteWarehouse } from "../controllers/warehouse.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

/**
 * @swagger
 * /api/warehouses:
 *   post:
 *     summary: Crear almacén (solo administrador)
 *     tags: [Warehouses]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, direccion]
 *             properties:
 *               nombre: { type: string, example: "Almacén Norte" }
 *               direccion: { type: string, example: "Calle 5 #10-20" }
 *               telefono: { type: string, example: "3007654321" }
 *     responses:
 *       201: { description: Almacén creado }
 *       400: { description: Datos inválidos }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 *       409: { description: Nombre duplicado }
 */
router.post("/warehouses", authMiddleware, authorizeRoles("administrador"), createWarehouse);

/**
 * @swagger
 * /api/warehouses:
 *   get:
 *     summary: Listar almacenes (autenticado)
 *     tags: [Warehouses]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: page, schema: { type: integer } }
 *       - { in: query, name: limit, schema: { type: integer } }
 *       - { in: query, name: includeDeleted, schema: { type: boolean } }
 *     responses:
 *       200: { description: Lista paginada }
 *       401: { description: No autenticado }
 */
router.get("/warehouses", authMiddleware, getWarehouses);

/**
 * @swagger
 * /api/warehouses/{id}:
 *   get:
 *     summary: Obtener almacén por id (autenticado)
 *     tags: [Warehouses]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: Almacén encontrado }
 *       401: { description: No autenticado }
 *       404: { description: No encontrado }
 */
router.get("/warehouses/:id", authMiddleware, getWarehouseById);

/**
 * @swagger
 * /api/warehouses/{id}:
 *   put:
 *     summary: Actualizar almacén (solo administrador)
 *     tags: [Warehouses]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre: { type: string }
 *               direccion: { type: string }
 *               telefono: { type: string }
 *               estado: { type: string, enum: [activo, inactivo, eliminado] }
 *     responses:
 *       200: { description: Almacén actualizado }
 *       400: { description: Duplicado o estado inválido }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 *       404: { description: No encontrado }
 */
router.put("/warehouses/:id", authMiddleware, authorizeRoles("administrador"), updateWarehouse);

/**
 * @swagger
 * /api/warehouses/{id}:
 *   delete:
 *     summary: Eliminado lógico almacén -> estado='eliminado' (solo administrador)
 *     tags: [Warehouses]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: Eliminado lógicamente }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 *       404: { description: No encontrado }
 */
router.delete("/warehouses/:id", authMiddleware, authorizeRoles("administrador"), deleteWarehouse);

export default router;
