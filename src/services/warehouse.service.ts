import * as warehouseRepository from "../repositories/warehouse.repository.js";
import Warehouse from "../models/warehouse.model.js";
import { AppError } from "../utils/errors.js";
import { parsePagination, buildPaginatedResponse } from "../utils/pagination.js";
import type { PaginatedResponse } from "../types/common.js";

const VALID_ESTADOS = ["activo", "inactivo", "eliminado"] as const;

export interface CreateWarehouseInput {
  nombre: string;
  direccion: string;
  telefono?: string | null;
}

export interface UpdateWarehouseInput {
  nombre?: string;
  direccion?: string;
  telefono?: string | null;
  estado?: string;
}

export const createWarehouseService = async (input: CreateWarehouseInput): Promise<Warehouse> => {
  const { nombre, direccion, telefono } = input;
  if (!nombre || !direccion) {
    throw new AppError("nombre y direccion son requeridos", 400);
  }
  const nombreTrim = nombre.trim();
  const existing = await warehouseRepository.findByNombre(nombreTrim);
  if (existing) {
    throw new AppError(`Almacén con nombre ${nombreTrim} ya existe`, 409);
  }
  const warehouse = await warehouseRepository.create({
    nombre: nombreTrim,
    direccion: direccion.trim(),
    telefono: telefono?.trim() || null,
    estado: "activo",
  });
  return (await warehouseRepository.findById(warehouse.id)) as Warehouse;
};

export const getAllWarehousesService = async (query: { page?: unknown; limit?: unknown; includeDeleted?: unknown }): Promise<PaginatedResponse<Warehouse>> => {
  const { page, limit, offset } = parsePagination(query);
  const includeDeleted = query.includeDeleted === "true" || query.includeDeleted === true;
  const { rows, count } = await warehouseRepository.findAll({ includeDeleted, limit, offset });
  return buildPaginatedResponse(rows, count, page, limit);
};

export const getWarehouseByIdService = async (id: number): Promise<Warehouse> => {
  const warehouse = await warehouseRepository.findById(id);
  if (!warehouse) throw new AppError("Almacén no encontrado", 404);
  return warehouse;
};

export const updateWarehouseService = async (id: number, input: UpdateWarehouseInput): Promise<Warehouse> => {
  const warehouse = await warehouseRepository.findById(id);
  if (!warehouse) throw new AppError("Almacén no encontrado", 404);
  if (warehouse.estado === "eliminado") throw new AppError("No se puede actualizar almacén eliminado", 400);

  if (input.nombre !== undefined) {
    const nombreTrim = input.nombre.trim();
    if (nombreTrim !== warehouse.nombre) {
      const existing = await warehouseRepository.findByNombre(nombreTrim);
      if (existing && existing.id !== id) {
        throw new AppError(`Almacén con nombre ${nombreTrim} ya existe`, 409);
      }
    }
    input.nombre = nombreTrim;
  }

  if (input.estado !== undefined && !VALID_ESTADOS.includes(input.estado as never)) {
    throw new AppError(`estado debe ser uno de: ${VALID_ESTADOS.join(", ")}`, 400);
  }

  const payload: Record<string, unknown> = {};
  if (input.nombre !== undefined) payload.nombre = input.nombre.trim();
  if (input.direccion !== undefined) payload.direccion = input.direccion.trim();
  if (input.telefono !== undefined) payload.telefono = input.telefono ? input.telefono.trim() : null;
  if (input.estado !== undefined) payload.estado = input.estado;

  await warehouseRepository.update(id, payload as never);
  return (await warehouseRepository.findById(id)) as Warehouse;
};

export const deleteWarehouseService = async (id: number): Promise<Warehouse> => {
  const warehouse = await warehouseRepository.findById(id);
  if (!warehouse) throw new AppError("Almacén no encontrado", 404);
  if (warehouse.estado === "eliminado") throw new AppError("Almacén ya está eliminado", 400);
  const deleted = await warehouseRepository.softDelete(id);
  return deleted as Warehouse;
};
