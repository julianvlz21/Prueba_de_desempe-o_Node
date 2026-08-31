import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware.js";
import type { Role } from "../types/roles.js";

/**
 * Middleware de autorización por roles.
 * @param allowedRoles - roles permitidos (administrador, gestor_solicitudes)
 * @example authorizeRoles("administrador")
 */
export const authorizeRoles = (...allowedRoles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: "No autenticado" });
      return;
    }

    const userRole = req.user.role;

    if (!userRole) {
      res.status(403).json({ message: "Rol no definido en token — reautentica" });
      return;
    }

    if (!allowedRoles.includes(userRole)) {
      res.status(403).json({ message: `Rol '${userRole}' no autorizado para este recurso` });
      return;
    }

    next();
  };
};
