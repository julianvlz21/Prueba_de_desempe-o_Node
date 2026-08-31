import { Router } from "express";
import { register, login } from "../controllers/auth.controller.js";

const router = Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Registro de usuarios (público, elige role)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string, example: "Ana" }
 *               email: { type: string, example: "ana@example.com" }
 *               password: { type: string, example: "Password123" }
 *               role: { type: string, enum: [administrador, gestor_solicitudes], example: "gestor_solicitudes" }
 *     responses:
 *       201:
 *         description: Usuario registrado
 *         content:
 *           application/json:
 *             example:
 *               user: { id: 1, name: "Ana", email: "ana@example.com", role: "gestor_solicitudes" }
 *               token: "eyJhbGciOiJIUzI1NiIs..."
 *       400: { description: Datos inválidos o rol no permitido }
 *       409: { description: Email ya registrado }
 */
router.post("/auth/register", register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Inicio de sesión
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, example: "ana@example.com" }
 *               password: { type: string, example: "Password123" }
 *     responses:
 *       200:
 *         description: Login exitoso
 *         content:
 *           application/json:
 *             example:
 *               user: { id: 1, name: "Ana", email: "ana@example.com", role: "administrador" }
 *               token: "eyJhbGciOiJIUzI1NiIs..."
 *       400: { description: Campos faltantes }
 *       401: { description: Credenciales inválidas o usuario inactivo }
 */
router.post("/auth/login", login);

export default router;
