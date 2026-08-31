/**
 * Roles del sistema RiwiMediCare Plus.
 * - administrador: CRUD completo de clínicas, almacenes, medicamentos y solicitudes
 * - gestor_solicitudes: crear solicitudes, actualizar estado, consultar historial
 */
export const ROLES = ["administrador", "gestor_solicitudes"] as const;

export type Role = (typeof ROLES)[number];

/**
 * Valida si un valor es un rol permitido.
 */
export const isValidRole = (value: unknown): value is Role =>
  typeof value === "string" && (ROLES as readonly string[]).includes(value);
