import { Op } from "sequelize";
import Clinic, { ClinicCreationAttributes } from "../models/clinic.model.js";
import User from "../models/user.model.js";

/**
 * Busca clínica por NIT exacto.
 */
export const findByNit = async (nit: string): Promise<Clinic | null> => {
  return Clinic.findOne({ where: { nit } });
};

/**
 * Busca por PK con responsable poblado.
 */
export const findById = async (id: number): Promise<Clinic | null> => {
  return Clinic.findByPk(id, {
    include: [{ model: User, as: "responsable", attributes: ["id", "name", "email", "role", "estado"] }],
  });
};

/**
 * Lista con filtro por estado (por defecto excluye 'eliminada') y paginación opcional.
 */
export const findAll = async (options: {
  includeDeleted?: boolean;
  limit?: number;
  offset?: number;
}): Promise<{ rows: Clinic[]; count: number }> => {
  const where: Record<string, unknown> = {};
  if (!options.includeDeleted) {
    where.estado = { [Op.ne]: "eliminada" };
  }

  const { rows, count } = await Clinic.findAndCountAll({
    where,
    include: [{ model: User, as: "responsable", attributes: ["id", "name", "email", "role"] }],
    order: [["id", "ASC"]],
    limit: options.limit,
    offset: options.offset,
  });

  return { rows, count };
};

export const create = async (data: ClinicCreationAttributes): Promise<Clinic> => {
  return Clinic.create(data);
};

export const update = async (id: number, data: Partial<ClinicCreationAttributes>): Promise<Clinic | null> => {
  const clinic = await Clinic.findByPk(id);
  if (!clinic) return null;
  return clinic.update(data);
};

/**
 * Eliminado lógico: marca estado='eliminada'.
 */
export const softDelete = async (id: number): Promise<Clinic | null> => {
  const clinic = await Clinic.findByPk(id);
  if (!clinic) return null;
  return clinic.update({ estado: "eliminada" });
};
