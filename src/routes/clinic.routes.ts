import { Router } from "express";
import { createClinic, getClinics, getClinicById, updateClinic, deleteClinic } from "../controllers/clinic.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

/**
 * @swagger
 * /api/clinics:
 *   post:
 *     summary: Crear clínica (solo administrador)
 *     tags: [Clinics]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, nit, direccion]
 *             properties:
 *               nombre: { type: string, example: "Clínica Central" }
 *               nit: { type: string, example: "900123456-1" }
 *               direccion: { type: string, example: "Cra 10 #20-30" }
 *               telefono: { type: string, example: "3001234567" }
 *               responsableId: { type: integer, example: 1, description: "FK User id responsable" }
 *     responses:
 *       201: { description: Clínica creada }
 *       400: { description: Datos inválidos / responsable no existe }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 *       409: { description: NIT duplicado }
 */
router.post("/clinics", authMiddleware, authorizeRoles("administrador"), createClinic);

/**
 * @swagger
 * /api/clinics:
 *   get:
 *     summary: Listar clínicas (autenticado, excluye eliminadas por defecto)
 *     tags: [Clinics]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *         description: Página (default 1)
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *         description: Límite por página (default 10)
 *       - in: query
 *         name: includeDeleted
 *         schema: { type: boolean }
 *         description: Incluir eliminadas si true
 *     responses:
 *       200: { description: Lista paginada }
 *       401: { description: No autenticado }
 */
router.get("/clinics", authMiddleware, getClinics);

/**
 * @swagger
 * /api/clinics/{id}:
 *   get:
 *     summary: Obtener clínica por id (autenticado)
 *     tags: [Clinics]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Clínica encontrada }
 *       401: { description: No autenticado }
 *       404: { description: No encontrada }
 */
router.get("/clinics/:id", authMiddleware, getClinicById);

/**
 * @swagger
 * /api/clinics/{id}:
 *   put:
 *     summary: Actualizar clínica (solo administrador)
 *     tags: [Clinics]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre: { type: string }
 *               nit: { type: string }
 *               direccion: { type: string }
 *               telefono: { type: string }
 *               responsableId: { type: integer }
 *               estado: { type: string, enum: [activa, inactiva, eliminada] }
 *     responses:
 *       200: { description: Clínica actualizada }
 *       400: { description: NIT duplicado / estado inválido / clínica eliminada }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 *       404: { description: No encontrada }
 */
router.put("/clinics/:id", authMiddleware, authorizeRoles("administrador"), updateClinic);

/**
 * @swagger
 * /api/clinics/{id}:
 *   delete:
 *     summary: Eliminado lógico de clínica (solo administrador) -> estado='eliminada'
 *     tags: [Clinics]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Clínica eliminada lógicamente }
 *       400: { description: Ya eliminada }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 *       404: { description: No encontrada }
 */
router.delete("/clinics/:id", authMiddleware, authorizeRoles("administrador"), deleteClinic);

export default router;
