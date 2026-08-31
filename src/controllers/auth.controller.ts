import { Request, Response, NextFunction } from "express";
import { registerService, loginService } from "../services/auth.service.js";
import { AppError } from "../utils/errors.js";

/**
 * POST /api/auth/register — público, sin JWT, el usuario elige su role.
 */
export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, password, role } = req.body as {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
    };

    const result = await registerService({ name: name ?? "", email: email ?? "", password: password ?? "", role });

    res.status(201).json(result);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

/**
 * POST /api/auth/login — público.
 */
export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };

    const result = await loginService({ email: email ?? "", password: password ?? "" });

    res.status(200).json(result);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};
