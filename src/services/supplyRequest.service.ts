import * as supplyRequestRepository from "../repositories/supplyRequest.repository.js";
import * as clinicRepository from "../repositories/clinic.repository.js";
import * as medicationRepository from "../repositories/medication.repository.js";
import * as warehouseRepository from "../repositories/warehouse.repository.js";
import * as inventoryRepository from "../repositories/inventory.repository.js";
import SupplyRequest from "../models/supplyRequest.model.js";
import Inventory from "../models/inventory.model.js";
import sequelize from "../config/database.js";
import { AppError } from "../utils/errors.js";
import { parsePagination, buildPaginatedResponse } from "../utils/pagination.js";
import type { PaginatedResponse } from "../types/common.js";
import { isValidRequestStatus, isAllowedStatusTransition } from "../types/requestStatus.js";
import type { RequestStatus } from "../types/requestStatus.js";

export interface CreateRequestInput {
  clinicId: number;
  medicationId: number;
  warehouseId: number;
  quantity: number;
  observaciones?: string | null;
}

/**
 * Valida existencia y estado activo de entidades relacionadas.
 */
const validateRelations = async (clinicId: number, medicationId: number, warehouseId: number): Promise<void> => {
  const clinic = await clinicRepository.findById(clinicId);
  if (!clinic) throw new AppError(`Clínica con id ${clinicId} no existe`, 404);
  if (clinic.estado === "eliminada") throw new AppError(`Clínica con id ${clinicId} está eliminada`, 400);

  const medication = await medicationRepository.findById(medicationId);
  if (!medication) throw new AppError(`Medicamento con id ${medicationId} no existe`, 404);
  if (medication.estado === "eliminado") throw new AppError(`Medicamento con id ${medicationId} está eliminado`, 400);

  const warehouse = await warehouseRepository.findById(warehouseId);
  if (!warehouse) throw new AppError(`Almacén con id ${warehouseId} no existe`, 404);
  if (warehouse.estado === "eliminado") throw new AppError(`Almacén con id ${warehouseId} está eliminado`, 400);
};

export const createSupplyRequestService = async (input: CreateRequestInput, requestedBy: number): Promise<SupplyRequest> => {
  const { clinicId, medicationId, warehouseId, quantity, observaciones } = input;

  if (!clinicId || !medicationId || !warehouseId || quantity === undefined || quantity === null) {
    throw new AppError("clinicId, medicationId, warehouseId y quantity son requeridos", 400);
  }

  if (typeof quantity !== "number" || Number.isNaN(quantity) || !Number.isInteger(quantity) || quantity <= 0) {
    throw new AppError("quantity debe ser entero > 0", 400);
  }

  await validateRelations(clinicId, medicationId, warehouseId);

  // Transacción: verificar stock y crear solicitud decrementando inventario
  const result = await sequelize.transaction(async (t) => {
    const inventory = await Inventory.findOne({
      where: { warehouseId, medicationId },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!inventory) {
      throw new AppError(`No hay inventario para warehouseId ${warehouseId} y medicationId ${medicationId}`, 404);
    }

    if (inventory.stock < quantity) {
      throw new AppError(`Stock insuficiente: disponible ${inventory.stock}, solicitado ${quantity}`, 400);
    }

    await inventory.update({ stock: inventory.stock - quantity }, { transaction: t });

    const request = await SupplyRequest.create(
      {
        clinicId,
        medicationId,
        warehouseId,
        quantity,
        status: "pendiente",
        requestedBy,
        observaciones: observaciones?.trim() || null,
      },
      { transaction: t }
    );

    return request;
  });

  return (await supplyRequestRepository.findById(result.id)) as SupplyRequest;
};

export const getAllRequestsService = async (query: {
  clinicId?: unknown;
  warehouseId?: unknown;
  status?: unknown;
  page?: unknown;
  limit?: unknown;
  includeAnuladas?: unknown;
}): Promise<PaginatedResponse<SupplyRequest>> => {
  const { page, limit, offset } = parsePagination(query as never);
  const clinicId = query.clinicId ? Number(query.clinicId) : undefined;
  const warehouseId = query.warehouseId ? Number(query.warehouseId) : undefined;
  const status = query.status ? String(query.status) : undefined;
  const includeAnuladas = query.includeAnuladas === "true" || query.includeAnuladas === true;

  if (status && !isValidRequestStatus(status)) throw new AppError(`status inválido: ${status}`, 400);
  if (clinicId !== undefined && Number.isNaN(clinicId)) throw new AppError("clinicId debe ser numérico", 400);
  if (warehouseId !== undefined && Number.isNaN(warehouseId)) throw new AppError("warehouseId debe ser numérico", 400);

  const { rows, count } = await supplyRequestRepository.findAll({ clinicId, warehouseId, status: status as string, includeAnuladas, limit, offset });
  return buildPaginatedResponse(rows, count, page, limit);
};

export const getHistoryService = async (query: { page?: unknown; limit?: unknown }): Promise<PaginatedResponse<SupplyRequest>> => {
  const { page, limit, offset } = parsePagination(query as never);
  const { rows, count } = await supplyRequestRepository.findHistory({ limit, offset });
  return buildPaginatedResponse(rows, count, page, limit);
};

export const getRequestsByClinicService = async (clinicId: number, query: { page?: unknown; limit?: unknown; includeAnuladas?: unknown }): Promise<PaginatedResponse<SupplyRequest>> => {
  const clinic = await clinicRepository.findById(clinicId);
  if (!clinic) throw new AppError(`Clínica con id ${clinicId} no existe`, 404);

  const { page, limit, offset } = parsePagination(query as never);
  const includeAnuladas = query.includeAnuladas === "true" || query.includeAnuladas === true;
  const { rows, count } = await supplyRequestRepository.findByClinic(clinicId, { limit, offset, includeAnuladas });
  return buildPaginatedResponse(rows, count, page, limit);
};

export const getRequestByIdService = async (id: number): Promise<SupplyRequest> => {
  const request = await supplyRequestRepository.findById(id);
  if (!request) throw new AppError("Solicitud no encontrada", 404);
  return request;
};

export const updateStatusService = async (id: number, newStatus: string, observaciones?: string | null): Promise<SupplyRequest> => {
  if (!newStatus || !isValidRequestStatus(newStatus)) {
    throw new AppError(`status debe ser uno de: pendiente, aprobada, rechazada, en_transito, entregada, cancelada, anulada`, 400);
  }

  const request = await supplyRequestRepository.findById(id);
  if (!request) throw new AppError("Solicitud no encontrada", 404);

  const from = request.status as RequestStatus;
  const to = newStatus as RequestStatus;

  if (from === to) throw new AppError(`Solicitud ya está en estado ${from}`, 400);
  if (!isAllowedStatusTransition(from, to)) {
    throw new AppError(`Transición no permitida: ${from} -> ${to}`, 400);
  }

  // Si se anula con Opción A y viene de pendiente/aprobada, reabonar stock
  if (to === "anulada" && (from === "pendiente" || from === "aprobada")) {
    await sequelize.transaction(async (t) => {
      const inventory = await Inventory.findOne({
        where: { warehouseId: request.warehouseId, medicationId: request.medicationId },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (inventory) {
        await inventory.update({ stock: inventory.stock + request.quantity }, { transaction: t });
      }
      await request.update({ status: to, observaciones: observaciones !== undefined ? observaciones : request.observaciones }, { transaction: t });
    });
    return (await supplyRequestRepository.findById(id)) as SupplyRequest;
  }

  const updated = await supplyRequestRepository.updateStatus(id, to, observaciones !== undefined ? observaciones : null);
  return updated as SupplyRequest;
};

export const annulRequestService = async (id: number): Promise<SupplyRequest> => {
  const request = await supplyRequestRepository.findById(id);
  if (!request) throw new AppError("Solicitud no encontrada", 404);
  if (request.status === "anulada") throw new AppError("Solicitud ya está anulada", 400);

  // Delegar a updateStatus con validación de transición
  return updateStatusService(id, "anulada");
};
