import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as userRepository from "../repositories/user.repository.js";

interface CreateUserInput {
  name: string;
  email: string;
  password: string;
}

export const createUserService = async (input: CreateUserInput) => {
  const { name, email, password } = input;

  const existingUser = await userRepository.findByEmail(email);
  if (existingUser) {
    const error: any = new Error("Email already registered");
    error.status = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await userRepository.create({
    name,
    email,
    password: hashedPassword,
  });

  const secret = process.env.JWT_SECRET_KEY;
  if (!secret) {
    throw new Error("JWT_SECRET_KEY not defined");
  }

  const token = jwt.sign(
    { id: user.id, email: user.email },
    secret,
    { expiresIn: process.env.JWT_EXPIRE_IN || "15m" } as any
  );

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    token,
  };
};

export const getAllUsersService = async () => {
  return userRepository.findAll();
};
