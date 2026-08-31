import { Request, Response, NextFunction } from "express";
import { createUserService, getAllUsersService } from "../services/user.service.js";

export const createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, password, role } = req.body as { name?: string; email?: string; password?: string; role?: string };

    if (!name || !email || !password) {
      res.status(400).json({ message: "name, email and password are required" });
      return;
    }

    if (typeof password === "string" && password.length < 8) {
      res.status(400).json({ message: "password must be at least 8 characters" });
      return;
    }

    const result = await createUserService({ name, email, password, role: role as never });

    res.status(201).json(result);
  } catch (error: unknown) {
    if ((error as { status?: number }).status === 409) {
      res.status(409).json({ message: (error as Error).message });
      return;
    }
    next(error);
  }
};

export const getUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const users = await getAllUsersService();
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};
