import { Request, Response, NextFunction } from "express";
import { createUserService, getAllUsersService } from "../services/user.service.js";

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "name, email and password are required" });
    }

    if (typeof password === "string" && password.length < 8) {
      return res.status(400).json({ message: "password must be at least 8 characters" });
    }

    const result = await createUserService({ name, email, password });

    return res.status(201).json(result);
  } catch (error: any) {
    if (error.status === 409) {
      return res.status(409).json({ message: error.message });
    }
    next(error);
  }
};

export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await getAllUsersService();
    return res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};
