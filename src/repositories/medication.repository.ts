import { Op } from "sequelize";
import Medication, { MedicationCreationAttributes } from "../models/medication.model.js";

export const findByCodigo = async (codigo: string): Promise<Medication | null> => {
  return Medication.findOne({ where: { codigo } });
};

export const findById = async (id: number): Promise<Medication | null> => {
  return Medication.findByPk(id);
};

export const findAll = async (options: {
  includeDeleted?: boolean;
  limit?: number;
  offset?: number;
}): Promise<{ rows: Medication[]; count: number }> => {
  const where: Record<string, unknown> = {};
  if (!options.includeDeleted) {
    where.estado = { [Op.ne]: "eliminado" };
  }
  const { rows, count } = await Medication.findAndCountAll({
    where,
    order: [["id", "ASC"]],
    limit: options.limit,
    offset: options.offset,
  });
  return { rows, count };
};

export const create = async (data: MedicationCreationAttributes): Promise<Medication> => {
  return Medication.create(data);
};

export const update = async (id: number, data: Partial<MedicationCreationAttributes>): Promise<Medication | null> => {
  const medication = await Medication.findByPk(id);
  if (!medication) return null;
  return medication.update(data);
};

export const softDelete = async (id: number): Promise<Medication | null> => {
  const medication = await Medication.findByPk(id);
  if (!medication) return null;
  return medication.update({ estado: "eliminado" });
};
