import * as medicationRepository from "../repositories/medication.repository.js";
import Medication from "../models/medication.model.js";
import { AppError } from "../utils/errors.js";
import { parsePagination, buildPaginatedResponse } from "../utils/pagination.js";
import type { PaginatedResponse } from "../types/common.js";

const VALID_ESTADOS = ["disponible", "no_disponible", "eliminado"] as const;

export interface CreateMedicationInput {
  nombre: string;
  codigo: string;
  descripcion?: string | null;
  laboratorio?: string | null;
}

export interface UpdateMedicationInput {
  nombre?: string;
  codigo?: string;
  descripcion?: string | null;
  laboratorio?: string | null;
  estado?: string;
}

export const createMedicationService = async (input: CreateMedicationInput): Promise<Medication> => {
  const { nombre, codigo, descripcion, laboratorio } = input;
  if (!nombre || !codigo) {
    throw new AppError("nombre y codigo son requeridos", 400);
  }
  const codigoTrim = codigo.trim();
  const existing = await medicationRepository.findByCodigo(codigoTrim);
  if (existing) {
    throw new AppError(`Medicamento con código ${codigoTrim} ya existe`, 409);
  }
  const medication = await medicationRepository.create({
    nombre: nombre.trim(),
    codigo: codigoTrim,
    descripcion: descripcion?.trim() || null,
    laboratorio: laboratorio?.trim() || null,
    estado: "disponible",
  });
  return (await medicationRepository.findById(medication.id)) as Medication;
};

export const getAllMedicationsService = async (query: { page?: unknown; limit?: unknown; includeDeleted?: unknown }): Promise<PaginatedResponse<Medication>> => {
  const { page, limit, offset } = parsePagination(query);
  const includeDeleted = query.includeDeleted === "true" || query.includeDeleted === true;
  const { rows, count } = await medicationRepository.findAll({ includeDeleted, limit, offset });
  return buildPaginatedResponse(rows, count, page, limit);
};

export const getMedicationByIdService = async (id: number): Promise<Medication> => {
  const medication = await medicationRepository.findById(id);
  if (!medication) throw new AppError("Medicamento no encontrado", 404);
  return medication;
};

export const updateMedicationService = async (id: number, input: UpdateMedicationInput): Promise<Medication> => {
  const medication = await medicationRepository.findById(id);
  if (!medication) throw new AppError("Medicamento no encontrado", 404);
  if (medication.estado === "eliminado") throw new AppError("No se puede actualizar medicamento eliminado", 400);

  if (input.codigo !== undefined) {
    const codigoTrim = input.codigo.trim();
    if (codigoTrim !== medication.codigo) {
      const existing = await medicationRepository.findByCodigo(codigoTrim);
      if (existing && existing.id !== id) {
        throw new AppError(`Medicamento con código ${codigoTrim} ya existe`, 409);
      }
    }
    input.codigo = codigoTrim;
  }

  if (input.estado !== undefined && !VALID_ESTADOS.includes(input.estado as never)) {
    throw new AppError(`estado debe ser uno de: ${VALID_ESTADOS.join(", ")}`, 400);
  }

  const payload: Record<string, unknown> = {};
  if (input.nombre !== undefined) payload.nombre = input.nombre.trim();
  if (input.codigo !== undefined) payload.codigo = input.codigo.trim();
  if (input.descripcion !== undefined) payload.descripcion = input.descripcion ? input.descripcion.trim() : null;
  if (input.laboratorio !== undefined) payload.laboratorio = input.laboratorio ? input.laboratorio.trim() : null;
  if (input.estado !== undefined) payload.estado = input.estado;

  await medicationRepository.update(id, payload as never);
  return (await medicationRepository.findById(id)) as Medication;
};

export const deleteMedicationService = async (id: number): Promise<Medication> => {
  const medication = await medicationRepository.findById(id);
  if (!medication) throw new AppError("Medicamento no encontrado", 404);
  if (medication.estado === "eliminado") throw new AppError("Medicamento ya está eliminado", 400);
  const deleted = await medicationRepository.softDelete(id);
  return deleted as Medication;
};
