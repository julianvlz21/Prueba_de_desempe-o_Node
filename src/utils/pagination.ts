import type { PaginatedResponse } from "../types/common.js";

/**
 * Normaliza query page/limit a valores seguros.
 */
export const parsePagination = (query: { page?: unknown; limit?: unknown }): { page: number; limit: number; offset: number } => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

/**
 * Construye respuesta paginada.
 */
export const buildPaginatedResponse = <T>(data: T[], total: number, page: number, limit: number): PaginatedResponse<T> => ({
  data,
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
});
