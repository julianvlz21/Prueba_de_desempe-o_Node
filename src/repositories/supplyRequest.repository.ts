import { Op } from "sequelize";
import SupplyRequest, { SupplyRequestCreationAttributes } from "../models/supplyRequest.model.js";
import Clinic from "../models/clinic.model.js";
import Medication from "../models/medication.model.js";
import Warehouse from "../models/warehouse.model.js";
import User from "../models/user.model.js";

const includeAll = [
  { model: Clinic, as: "clinic" },
  { model: Medication, as: "medication" },
  { model: Warehouse, as: "warehouse" },
  { model: User, as: "requester", attributes: ["id", "name", "email", "role"] },
];

export const findById = async (id: number): Promise<SupplyRequest | null> => {
  return SupplyRequest.findByPk(id, { include: includeAll });
};

export const findAll = async (options: {
  clinicId?: number;
  warehouseId?: number;
  status?: string;
  requestedBy?: number;
  includeAnuladas?: boolean;
  limit?: number;
  offset?: number;
}): Promise<{ rows: SupplyRequest[]; count: number }> => {
  const where: Record<string, unknown> = {};
  if (options.clinicId !== undefined) where.clinicId = options.clinicId;
  if (options.warehouseId !== undefined) where.warehouseId = options.warehouseId;
  if (options.status !== undefined) where.status = options.status;
  if (options.requestedBy !== undefined) where.requestedBy = options.requestedBy;
  if (!options.includeAnuladas && !options.status) {
    where.status = { [Op.ne]: "anulada" };
  }

  const { rows, count } = await SupplyRequest.findAndCountAll({
    where,
    include: includeAll,
    order: [["id", "DESC"]],
    limit: options.limit,
    offset: options.offset,
  });
  return { rows, count };
};

export const findHistory = async (options: { limit?: number; offset?: number }): Promise<{ rows: SupplyRequest[]; count: number }> => {
  const { rows, count } = await SupplyRequest.findAndCountAll({
    include: includeAll,
    order: [["createdAt", "DESC"]],
    limit: options.limit,
    offset: options.offset,
  });
  return { rows, count };
};

export const findByClinic = async (clinicId: number, options: { limit?: number; offset?: number; includeAnuladas?: boolean }): Promise<{ rows: SupplyRequest[]; count: number }> => {
  const where: Record<string, unknown> = { clinicId };
  if (!options.includeAnuladas) {
    where.status = { [Op.ne]: "anulada" };
  }
  const { rows, count } = await SupplyRequest.findAndCountAll({
    where,
    include: includeAll,
    order: [["createdAt", "DESC"]],
    limit: options.limit,
    offset: options.offset,
  });
  return { rows, count };
};

export const create = async (data: SupplyRequestCreationAttributes): Promise<SupplyRequest> => {
  return SupplyRequest.create(data);
};

export const updateStatus = async (id: number, status: string, observaciones?: string | null): Promise<SupplyRequest | null> => {
  const request = await SupplyRequest.findByPk(id);
  if (!request) return null;
  const payload: Record<string, unknown> = { status };
  if (observaciones !== undefined) payload.observaciones = observaciones;
  return request.update(payload);
};

export const softAnnul = async (id: number): Promise<SupplyRequest | null> => {
  const request = await SupplyRequest.findByPk(id);
  if (!request) return null;
  return request.update({ status: "anulada" });
};
