import { Router } from "express";
import { createUser, getUsers } from "../controllers/user.controller.js";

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
 *     summary: Obtener todos los usuarios
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Lista de usuarios obtenida exitosamente
 *         content:
 *           application/json:
 *             example:
 *               - id: 1
 *                 name: "Ana"
 *                 email: "ana@example.com"
 *               - id: 2
 *                 name: "Juan"
 *                 email: "juan@example.com"
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             example:
 *               message: "Internal server error"
 */
router.get("/users", getUsers);

export default router;
