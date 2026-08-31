import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as userRepository from "../repositories/user.repository.js";
import type { Role } from "../types/roles.js";

interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role?: Role;
}

export const createUserService = async (input: CreateUserInput) => {
  const { name, email, password, role } = input;

  const existingUser = await userRepository.findByEmail(email.trim().toLowerCase());
  if (existingUser) {
    const error: unknown = new Error("Email already registered");
    (error as { status?: number }).status = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await userRepository.create({
    name,
    email: email.trim().toLowerCase(),
    password: hashedPassword,
    role: role ?? "gestor_solicitudes",
    estado: "activo",
  });

  const secret = process.env.JWT_SECRET_KEY;
  if (!secret) {
    throw new Error("JWT_SECRET_KEY not defined");
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, secret, { expiresIn: (process.env.JWT_EXPIRE_IN || "15m") as string } as never);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    token,
  };
};

export const getAllUsersService = async () => {
  return userRepository.findAll();
};

export const getUserByIdService = async (id: number) => {
  return userRepository.findById(id);
};
