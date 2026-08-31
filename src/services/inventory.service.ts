import * as inventoryRepository from "../repositories/inventory.repository.js";
import * as warehouseRepository from "../repositories/warehouse.repository.js";
import * as medicationRepository from "../repositories/medication.repository.js";
import Inventory from "../models/inventory.model.js";
import { AppError } from "../utils/errors.js";
import { parsePagination, buildPaginatedResponse } from "../utils/pagination.js";
import type { PaginatedResponse } from "../types/common.js";

export interface CreateInventoryInput {
  warehouseId: number;
  medicationId: number;
  stock?: number;
  lote?: string | null;
  fechaVencimiento?: string | null;
}

export interface AdjustStockInput {
  delta: number;
  lote?: string | null;
  fechaVencimiento?: string | null;
}

const validateWarehouseAndMedication = async (warehouseId: number, medicationId: number): Promise<void> => {
  const warehouse = await warehouseRepository.findById(warehouseId);
  if (!warehouse) throw new AppError(`Almacén con id ${warehouseId} no existe`, 404);
  if (warehouse.estado === "eliminado") throw new AppError(`Almacén con id ${warehouseId} está eliminado`, 400);

  const medication = await medicationRepository.findById(medicationId);
  if (!medication) throw new AppError(`Medicamento con id ${medicationId} no existe`, 404);
  if (medication.estado === "eliminado") throw new AppError(`Medicamento con id ${medicationId} está eliminado`, 400);
};

export const createInventoryService = async (input: CreateInventoryInput): Promise<Inventory> => {
  const { warehouseId, medicationId, stock, lote, fechaVencimiento } = input;

  if (!warehouseId || !medicationId) {
    throw new AppError("warehouseId y medicationId son requeridos", 400);
  }

  if (stock !== undefined && stock !== null && stock < 0) {
    throw new AppError("stock debe ser >= 0", 400);
  }

  await validateWarehouseAndMedication(warehouseId, medicationId);

  const existing = await inventoryRepository.findByWarehouseAndMedication(warehouseId, medicationId);
  if (existing) {
    throw new AppError(`Inventario ya existe para warehouseId ${warehouseId} y medicationId ${medicationId}`, 409);
  }

  const inventory = await inventoryRepository.create({
    warehouseId,
    medicationId,
    stock: stock ?? 0,
    lote: lote?.trim() || null,
    fechaVencimiento: fechaVencimiento ? new Date(fechaVencimiento) : null,
  });

  return (await inventoryRepository.findById(inventory.id)) as Inventory;
};

export const getAllInventoriesService = async (query: {
  warehouseId?: unknown;
  medicationId?: unknown;
  page?: unknown;
  limit?: unknown;
}): Promise<PaginatedResponse<Inventory>> => {
  const { page, limit, offset } = parsePagination(query as never);
  const warehouseId = query.warehouseId ? Number(query.warehouseId) : undefined;
  const medicationId = query.medicationId ? Number(query.medicationId) : undefined;

  if (warehouseId !== undefined && Number.isNaN(warehouseId)) throw new AppError("warehouseId debe ser numérico", 400);
  if (medicationId !== undefined && Number.isNaN(medicationId)) throw new AppError("medicationId debe ser numérico", 400);

  const { rows, count } = await inventoryRepository.findAll({ warehouseId, medicationId, limit, offset });
  return buildPaginatedResponse(rows, count, page, limit);
};

export const getInventoryByIdService = async (id: number): Promise<Inventory> => {
  const inventory = await inventoryRepository.findById(id);
  if (!inventory) throw new AppError("Inventario no encontrado", 404);
  return inventory;
};

export const adjustStockService = async (id: number, input: AdjustStockInput): Promise<Inventory> => {
  const { delta, lote, fechaVencimiento } = input;

  if (delta === undefined || delta === null || typeof delta !== "number" || Number.isNaN(delta)) {
    throw new AppError("delta es requerido y debe ser numérico (ej: +50 o -20)", 400);
  }
  if (delta === 0) throw new AppError("delta no puede ser 0", 400);

  const inventory = await inventoryRepository.findById(id);
  if (!inventory) throw new AppError("Inventario no encontrado", 404);

  try {
    const updated = await inventoryRepository.adjustStock(id, delta);
    if (!updated) throw new AppError("Inventario no encontrado", 404);

    // Actualizar lote/fecha si se proveen (mundo laboral: lote puede cambiar en reposición)
    if (lote !== undefined || fechaVencimiento !== undefined) {
      const payload: Record<string, unknown> = {};
      if (lote !== undefined) payload.lote = lote ? String(lote).trim() : null;
      if (fechaVencimiento !== undefined) payload.fechaVencimiento = fechaVencimiento ? new Date(String(fechaVencimiento)) : null;
      await inventoryRepository.update(id, payload as never);
    }

    return (await inventoryRepository.findById(id)) as Inventory;
  } catch (error: unknown) {
    if ((error as { status?: number }).status === 400) throw error;
    throw error;
  }
};

export const deleteInventoryService = async (id: number): Promise<void> => {
  const inventory = await inventoryRepository.findById(id);
  if (!inventory) throw new AppError("Inventario no encontrado", 404);
  await inventoryRepository.remove(id);
};
