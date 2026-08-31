import * as clinicRepository from "../repositories/clinic.repository.js";
import * as userRepository from "../repositories/user.repository.js";
import Clinic from "../models/clinic.model.js";
import { AppError } from "../utils/errors.js";
import { parsePagination, buildPaginatedResponse } from "../utils/pagination.js";
import type { PaginatedResponse } from "../types/common.js";

const VALID_ESTADOS = ["activa", "inactiva", "eliminada"] as const;

export interface CreateClinicInput {
  nombre: string;
  nit: string;
  direccion: string;
  telefono?: string | null;
  responsableId?: number | null;
}

export interface UpdateClinicInput {
  nombre?: string;
  nit?: string;
  direccion?: string;
  telefono?: string | null;
  responsableId?: number | null;
  estado?: string;
}

/**
 * Valida existencia de responsable si se provee.
 */
const validateResponsable = async (responsableId?: number | null): Promise<void> => {
  if (responsableId === undefined || responsableId === null) return;
  const user = await userRepository.findById(responsableId);
  if (!user) throw new AppError(`Responsable con id ${responsableId} no existe`, 404);
  if (user.estado === "eliminado" || user.estado === "inactivo") {
    throw new AppError(`Responsable con id ${responsableId} está inactivo/eliminado`, 400);
  }
};

export const createClinicService = async (input: CreateClinicInput): Promise<Clinic> => {
  const { nombre, nit, direccion, telefono, responsableId } = input;

  if (!nombre || !nit || !direccion) {
    throw new AppError("nombre, nit y direccion son requeridos", 400);
  }

  const nitTrim = nit.trim();
  const existing = await clinicRepository.findByNit(nitTrim);
  if (existing) {
    throw new AppError(`Clínica con NIT ${nitTrim} ya existe`, 409);
  }

  await validateResponsable(responsableId ?? null);

  const clinic = await clinicRepository.create({
    nombre: nombre.trim(),
    nit: nitTrim,
    direccion: direccion.trim(),
    telefono: telefono?.trim() || null,
    responsableId: responsableId ?? null,
    estado: "activa",
  });

  return (await clinicRepository.findById(clinic.id)) as Clinic;
};

export const getAllClinicsService = async (query: { page?: unknown; limit?: unknown; includeDeleted?: unknown }): Promise<PaginatedResponse<Clinic>> => {
  const { page, limit, offset } = parsePagination(query);
  const includeDeleted = query.includeDeleted === "true" || query.includeDeleted === true;

  const { rows, count } = await clinicRepository.findAll({ includeDeleted, limit, offset });

  return buildPaginatedResponse(rows, count, page, limit);
};

export const getClinicByIdService = async (id: number): Promise<Clinic> => {
  const clinic = await clinicRepository.findById(id);
  if (!clinic) throw new AppError("Clínica no encontrada", 404);
  return clinic;
};

export const updateClinicService = async (id: number, input: UpdateClinicInput): Promise<Clinic> => {
  const clinic = await clinicRepository.findById(id);
  if (!clinic) throw new AppError("Clínica no encontrada", 404);
  if (clinic.estado === "eliminada") throw new AppError("No se puede actualizar clínica eliminada", 400);

  if (input.nit !== undefined) {
    const nitTrim = input.nit.trim();
    if (nitTrim !== clinic.nit) {
      const existing = await clinicRepository.findByNit(nitTrim);
      if (existing && existing.id !== id) {
        throw new AppError(`Clínica con NIT ${nitTrim} ya existe`, 409);
      }
    }
    input.nit = nitTrim;
  }

  if (input.estado !== undefined && !VALID_ESTADOS.includes(input.estado as never)) {
    throw new AppError(`estado debe ser uno de: ${VALID_ESTADOS.join(", ")}`, 400);
  }

  if (input.responsableId !== undefined) {
    await validateResponsable(input.responsableId);
  }

  const payload: Record<string, unknown> = {};
  if (input.nombre !== undefined) payload.nombre = input.nombre.trim();
  if (input.nit !== undefined) payload.nit = input.nit.trim();
  if (input.direccion !== undefined) payload.direccion = input.direccion.trim();
  if (input.telefono !== undefined) payload.telefono = input.telefono ? input.telefono.trim() : null;
  if (input.responsableId !== undefined) payload.responsableId = input.responsableId;
  if (input.estado !== undefined) payload.estado = input.estado;

  const updated = await clinicRepository.update(id, payload as never);
  return (await clinicRepository.findById(id)) as Clinic;
};

export const deleteClinicService = async (id: number): Promise<Clinic> => {
  const clinic = await clinicRepository.findById(id);
  if (!clinic) throw new AppError("Clínica no encontrada", 404);
  if (clinic.estado === "eliminada") throw new AppError("Clínica ya está eliminada", 400);

  const deleted = await clinicRepository.softDelete(id);
  return deleted as Clinic;
};
