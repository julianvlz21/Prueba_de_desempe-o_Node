import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { Role } from "../types/roles.js";

export interface AuthRequest extends Request {
  user?: { id: number; email: string; role: Role };
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ message: "No token provided" });
    return;
  }

  const token = authHeader.split(" ")[1];
  const secret = process.env.JWT_SECRET_KEY;

  if (!secret) {
    res.status(500).json({ message: "JWT_SECRET_KEY not defined" });
    return;
  }

  try {
    const decoded = jwt.verify(token, secret) as { id: number; email: string; role: Role; iat?: number; exp?: number };
    if (!decoded.role) {
      res.status(401).json({ message: "Token sin role — reautentica" });
      return;
    }
    req.user = { id: decoded.id, email: decoded.email, role: decoded.role };
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
    return;
  }
};
