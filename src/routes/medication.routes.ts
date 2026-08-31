import { Router } from "express";
import { createMedication, getMedications, getMedicationById, updateMedication, deleteMedication } from "../controllers/medication.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

/**
 * @swagger
 * /api/medications:
 *   post:
 *     summary: Crear medicamento (solo administrador)
 *     tags: [Medications]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, codigo]
 *             properties:
 *               nombre: { type: string, example: "Paracetamol 500mg" }
 *               codigo: { type: string, example: "MED-001" }
 *               descripcion: { type: string, example: "Analgésico" }
 *               laboratorio: { type: string, example: "Bayer" }
 *     responses:
 *       201: { description: Medicamento creado }
 *       400: { description: Datos inválidos }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 *       409: { description: Código duplicado }
 */
router.post("/medications", authMiddleware, authorizeRoles("administrador"), createMedication);

/**
 * @swagger
 * /api/medications:
 *   get:
 *     summary: Listar medicamentos (autenticado)
 *     tags: [Medications]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: page, schema: { type: integer } }
 *       - { in: query, name: limit, schema: { type: integer } }
 *       - { in: query, name: includeDeleted, schema: { type: boolean } }
 *     responses:
 *       200: { description: Lista paginada }
 *       401: { description: No autenticado }
 */
router.get("/medications", authMiddleware, getMedications);

/**
 * @swagger
 * /api/medications/{id}:
 *   get:
 *     summary: Obtener medicamento por id (autenticado)
 *     tags: [Medications]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: Medicamento encontrado }
 *       401: { description: No autenticado }
 *       404: { description: No encontrado }
 */
router.get("/medications/:id", authMiddleware, getMedicationById);

/**
 * @swagger
 * /api/medications/{id}:
 *   put:
 *     summary: Actualizar medicamento (solo administrador)
 *     tags: [Medications]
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
 *               codigo: { type: string }
 *               descripcion: { type: string }
 *               laboratorio: { type: string }
 *               estado: { type: string, enum: [disponible, no_disponible, eliminado] }
 *     responses:
 *       200: { description: Medicamento actualizado }
 *       400: { description: Duplicado o estado inválido }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 *       404: { description: No encontrado }
 */
router.put("/medications/:id", authMiddleware, authorizeRoles("administrador"), updateMedication);

/**
 * @swagger
 * /api/medications/{id}:
 *   delete:
 *     summary: Eliminado lógico medicamento -> estado='eliminado' (solo administrador)
 *     tags: [Medications]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: Eliminado lógicamente }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 *       404: { description: No encontrado }
 */
router.delete("/medications/:id", authMiddleware, authorizeRoles("administrador"), deleteMedication);

export default router;
