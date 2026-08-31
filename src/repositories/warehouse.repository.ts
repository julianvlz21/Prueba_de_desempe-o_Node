import { Op } from "sequelize";
import Warehouse, { WarehouseCreationAttributes } from "../models/warehouse.model.js";

export const findByNombre = async (nombre: string): Promise<Warehouse | null> => {
  return Warehouse.findOne({ where: { nombre } });
};

export const findById = async (id: number): Promise<Warehouse | null> => {
  return Warehouse.findByPk(id);
};

export const findAll = async (options: {
  includeDeleted?: boolean;
  limit?: number;
  offset?: number;
}): Promise<{ rows: Warehouse[]; count: number }> => {
  const where: Record<string, unknown> = {};
  if (!options.includeDeleted) {
    where.estado = { [Op.ne]: "eliminado" };
  }
  const { rows, count } = await Warehouse.findAndCountAll({
    where,
    order: [["id", "ASC"]],
    limit: options.limit,
    offset: options.offset,
  });
  return { rows, count };
};

export const create = async (data: WarehouseCreationAttributes): Promise<Warehouse> => {
  return Warehouse.create(data);
};

export const update = async (id: number, data: Partial<WarehouseCreationAttributes>): Promise<Warehouse | null> => {
  const warehouse = await Warehouse.findByPk(id);
  if (!warehouse) return null;
  return warehouse.update(data);
};

export const softDelete = async (id: number): Promise<Warehouse | null> => {
  const warehouse = await Warehouse.findByPk(id);
  if (!warehouse) return null;
  return warehouse.update({ estado: "eliminado" });
};
