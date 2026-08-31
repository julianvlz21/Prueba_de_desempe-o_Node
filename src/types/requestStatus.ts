/**
 * Estados del ciclo de vida de una solicitud de abastecimiento.
 * 'anulada' representa el eliminado lógico requerido por la prueba.
 */
export const REQUEST_STATUSES = [
  "pendiente",
  "aprobada",
  "rechazada",
  "en_transito",
  "entregada",
  "cancelada",
  "anulada",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

/** Estados que se consideran activos (no eliminados). */
export const ACTIVE_REQUEST_STATUSES: readonly RequestStatus[] = [
  "pendiente",
  "aprobada",
  "en_transito",
] as const;

export const isValidRequestStatus = (value: unknown): value is RequestStatus =>
  typeof value === "string" && (REQUEST_STATUSES as readonly string[]).includes(value);

/**
 * Mapa de transiciones permitidas entre estados.
 * Usado por el middleware validateStatusTransition en Fases posteriores.
 */
export const ALLOWED_STATUS_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  pendiente: ["aprobada", "rechazada", "cancelada", "anulada"],
  aprobada: ["en_transito", "cancelada", "anulada"],
  rechazada: ["anulada"],
  en_transito: ["entregada", "cancelada", "anulada"],
  entregada: ["anulada"],
  cancelada: ["anulada"],
  anulada: [],
};

/**
 * Verifica si una transición de estado es permitida.
 */
export const isAllowedStatusTransition = (
  from: RequestStatus,
  to: RequestStatus
): boolean => {
  const allowed = ALLOWED_STATUS_TRANSITIONS[from];
  return allowed ? allowed.includes(to) : false;
};
