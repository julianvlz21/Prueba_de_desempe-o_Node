import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as userRepository from "../repositories/user.repository.js";
import { isValidRole, ROLES } from "../types/roles.js";
import type { Role } from "../types/roles.js";
import { AppError } from "../utils/errors.js";

/**
 * Datos para registro de usuario (endpoint público sin JWT).
 */
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: Role | string;
}

/**
 * Datos para login.
 */
export interface LoginInput {
  email: string;
  password: string;
}

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET_KEY;
  if (!secret) throw new AppError("JWT_SECRET_KEY not defined", 500);
  return secret;
};

const signToken = (payload: { id: number; email: string; role: Role }): string => {
  const secret = getJwtSecret();
  return jwt.sign(payload, secret, { expiresIn: (process.env.JWT_EXPIRE_IN || "15m") as string & { toString(): string } } as never);
};

/**
 * Registra un nuevo usuario. El rol es elegido por el propio usuario (PDF: sin control JWT).
 * Valida datos, rol permitido, email único, hashea password y retorna user + token.
 */
export const registerService = async (input: RegisterInput): Promise<{ user: { id: number; name: string; email: string; role: Role }; token: string }> => {
  const { name, email, password, role: rawRole } = input;

  if (!name || !email || !password) {
    throw new AppError("name, email and password are required", 400);
  }

  if (typeof password === "string" && password.length < 8) {
    throw new AppError("password must be at least 8 characters", 400);
  }

  const emailNormalized = email.trim().toLowerCase();
  const role: Role = rawRole ? (String(rawRole).trim() as Role) : "gestor_solicitudes";

  if (!isValidRole(role)) {
    throw new AppError(`role must be one of: ${ROLES.join(", ")}`, 400);
  }

  const existing = await userRepository.findByEmail(emailNormalized);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await userRepository.create({
    name: name.trim(),
    email: emailNormalized,
    password: hashedPassword,
    role,
    estado: "activo",
  });

  const token = signToken({ id: user.id, email: user.email, role: user.role as Role });

  return {
    user: { id: user.id, name: user.name, email: user.email, role: user.role as Role },
    token,
  };
};

/**
 * Autentica usuario y retorna token JWT con role.
 */
export const loginService = async (input: LoginInput): Promise<{ user: { id: number; name: string; email: string; role: Role }; token: string }> => {
  const { email, password } = input;

  if (!email || !password) {
    throw new AppError("email and password are required", 400);
  }

  const emailNormalized = email.trim().toLowerCase();
  const user = await userRepository.findByEmail(emailNormalized);

  if (!user) {
    throw new AppError("Invalid credentials", 401);
  }

  if (user.estado === "eliminado" || user.estado === "inactivo") {
    throw new AppError("User is inactive or deleted", 401);
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    throw new AppError("Invalid credentials", 401);
  }

  const token = signToken({ id: user.id, email: user.email, role: user.role as Role });

  return {
    user: { id: user.id, name: user.name, email: user.email, role: user.role as Role },
    token,
  };
};
