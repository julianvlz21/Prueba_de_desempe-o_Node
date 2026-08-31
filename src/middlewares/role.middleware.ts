import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware.js";
import { Role } from "../types/roles.js";

/**
 * Middleware de autorización por roles.
 * @param allowedRoles - roles permitidos (administrador, gestor_solicitudes)
 * @example authorizeRoles("administrador")
 */
export const authorizeRoles = (...allowedRoles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "No autenticado" });
    }

    const userRole = (req.user as unknown as { role?: Role }).role;

    if (!userRole) {
      return res.status(403).json({ message: "Rol no definido en token — reautentica" });
    }

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ message: `Rol '${userRole}' no autorizado para este recurso` });
    }

    next();
  };
};
