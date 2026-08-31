/**
 * Tipos comunes transversales.
 */

/** Respuesta paginada genérica. */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Parámetros de paginación por query string. */
export interface PaginationParams {
  page?: number;
  limit?: number;
}

/** Respuesta API genérica. */
export interface ApiResponse<T> {
  message?: string;
  data?: T;
}

/** Opciones de filtro por estado (para soft-delete). */
export interface StateFilter {
  estado?: string;
  includeDeleted?: boolean;
}
