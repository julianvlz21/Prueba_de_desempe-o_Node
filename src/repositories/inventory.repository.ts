import { Op } from "sequelize";
import Inventory, { InventoryCreationAttributes } from "../models/inventory.model.js";
import Warehouse from "../models/warehouse.model.js";
import Medication from "../models/medication.model.js";
import sequelize from "../config/database.js";

export const findByWarehouseAndMedication = async (warehouseId: number, medicationId: number): Promise<Inventory | null> => {
  return Inventory.findOne({ where: { warehouseId, medicationId } });
};

export const findById = async (id: number): Promise<Inventory | null> => {
  return Inventory.findByPk(id, {
    include: [
      { model: Warehouse, as: "warehouse" },
      { model: Medication, as: "medication" },
    ],
  });
};

export const findAll = async (options: {
  warehouseId?: number;
  medicationId?: number;
  limit?: number;
  offset?: number;
}): Promise<{ rows: Inventory[]; count: number }> => {
  const where: Record<string, unknown> = {};
  if (options.warehouseId !== undefined) where.warehouseId = options.warehouseId;
  if (options.medicationId !== undefined) where.medicationId = options.medicationId;

  const { rows, count } = await Inventory.findAndCountAll({
    where,
    include: [
      { model: Warehouse, as: "warehouse" },
      { model: Medication, as: "medication" },
    ],
    order: [["id", "ASC"]],
    limit: options.limit,
    offset: options.offset,
  });
  return { rows, count };
};

export const create = async (data: InventoryCreationAttributes): Promise<Inventory> => {
  return Inventory.create(data);
};

/**
 * Ajuste incremental de stock con transacción y lock optimista.
 * Valida que stock+delta >=0 a nivel DB.
 */
export const adjustStock = async (id: number, delta: number): Promise<Inventory | null> => {
  return sequelize.transaction(async (t) => {
    const inventory = await Inventory.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
    if (!inventory) return null;
    const newStock = inventory.stock + delta;
    if (newStock < 0) {
      const err: unknown = new Error(`Stock insuficiente: stock actual ${inventory.stock}, delta ${delta} resulta ${newStock}`);
      (err as { status?: number }).status = 400;
      throw err;
    }
    await inventory.update({ stock: newStock }, { transaction: t });
    return inventory;
  });
};

export const update = async (id: number, data: Partial<InventoryCreationAttributes>): Promise<Inventory | null> => {
  const inventory = await Inventory.findByPk(id);
  if (!inventory) return null;
  return inventory.update(data);
};

export const remove = async (id: number): Promise<boolean> => {
  const inventory = await Inventory.findByPk(id);
  if (!inventory) return false;
  await inventory.destroy();
  return true;
};
