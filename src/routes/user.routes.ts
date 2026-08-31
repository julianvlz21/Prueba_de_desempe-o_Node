import { Router } from "express";
import { createUser, getUsers } from "../controllers/user.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = Router();

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Crear un nuevo usuario (hash bcrypt + JWT)
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Ana"
 *               email:
 *                 type: string
 *                 example: "ana@example.com"
 *               password:
 *                 type: string
 *                 example: "Password123"
 *               role:
 *                 type: string
 *                 enum: [administrador, gestor_solicitudes]
 *                 example: "gestor_solicitudes"
 *                 description: "Rol opcional, por defecto gestor_solicitudes (público sin JWT)"
 *     responses:
 *       201:
 *         description: Usuario creado exitosamente
 *         content:
 *           application/json:
 *             example:
 *               user:
 *                 id: 1
 *                 name: "Ana"
 *                 email: "ana@example.com"
 *                 role: "gestor_solicitudes"
 *               token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *       400:
 *         description: Datos inválidos (campos faltantes o password < 8)
 *         content:
 *           application/json:
 *             example:
 *               message: "name, email and password are required"
 *       409:
 *         description: Email ya registrado
 *         content:
 *           application/json:
 *             example:
 *               message: "Email already registered"
 *       500:
 *         description: Error interno del servidor
 */
router.post("/users", createUser);

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Obtener todos los usuarios (requiere JWT)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuarios obtenida exitosamente
 *         content:
 *           application/json:
 *             example:
 *               - id: 1
 *                 name: "Ana"
 *                 email: "ana@example.com"
 *                 role: "administrador"
 *               - id: 2
 *                 name: "Juan"
 *                 email: "juan@example.com"
 *                 role: "gestor_solicitudes"
 *       401:
 *         description: No autenticado — falta o token inválido
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             example:
 *               message: "Internal server error"
 */
router.get("/users", authMiddleware, getUsers);

export default router;
