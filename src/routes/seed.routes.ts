import { Router } from "express";
import multer from "multer";
import { seedUsers, seedClinics, seedWarehouses, seedMedications } from "../controllers/seed.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

/**
 * @swagger
 * /api/seed/users:
 *   post:
 *     summary: Seeder users via JSON file (solo administrador)
 *     tags:
 *       - Seed
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Archivo JSON array de {name,email,password,role}
 *     responses:
 *       201:
 *         description: Seed completado con inserted/skipped
 *       400:
 *         description: JSON inválido o archivo faltante
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo administrador
 */
router.post("/seed/users", upload.single("file"), seedUsers);

/**
 * @swagger
 * /api/seed/clinics:
 *   post:
 *     summary: Seeder clinics via JSON file (solo administrador)
 *     tags: [Seed]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file]
 *             properties:
 *               file: { type: string, format: binary, description: "JSON array de {nombre,nit,direccion,telefono?,responsableId?}" }
 *     responses:
 *       201: { description: Seed completado }
 *       400: { description: JSON inválido }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 */
router.post("/seed/clinics", upload.single("file"), seedClinics);

/**
 * @swagger
 * /api/seed/warehouses:
 *   post:
 *     summary: Seeder warehouses via JSON file (solo administrador)
 *     tags:
 *       - Seed
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: JSON array de {nombre,direccion,telefono?}
 *     responses:
 *       201:
 *         description: Seed completado
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo administrador
 */
router.post("/seed/warehouses", upload.single("file"), seedWarehouses);

/**
 * @swagger
 * /api/seed/medications:
 *   post:
 *     summary: Seeder medications via JSON file (solo administrador)
 *     tags: [Seed]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file]
 *             properties:
 *               file: { type: string, format: binary, description: "JSON array de {nombre,codigo,descripcion?,laboratorio?}" }
 *     responses:
 *       201: { description: Seed completado }
 *       401: { description: No autenticado }
 *       403: { description: Solo administrador }
 */
router.post("/seed/medications", upload.single("file"), seedMedications);

export default router;
