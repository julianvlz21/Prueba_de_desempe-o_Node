import { Request, Response, NextFunction } from "express";
import {
  createWarehouseService,
  getAllWarehousesService,
  getWarehouseByIdService,
  updateWarehouseService,
  deleteWarehouseService,
} from "../services/warehouse.service.js";
import { AppError } from "../utils/errors.js";

export const createWarehouse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { nombre, direccion, telefono } = req.body as { nombre?: string; direccion?: string; telefono?: string };
    const warehouse = await createWarehouseService({ nombre: nombre ?? "", direccion: direccion ?? "", telefono });
    res.status(201).json(warehouse);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const getWarehouses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await getAllWarehousesService(req.query as never);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getWarehouseById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const warehouse = await getWarehouseByIdService(id);
    res.status(200).json(warehouse);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const updateWarehouse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const warehouse = await updateWarehouseService(id, req.body as never);
    res.status(200).json(warehouse);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const deleteWarehouse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const warehouse = await deleteWarehouseService(id);
    res.status(200).json({ message: "Almacén eliminado lógicamente", warehouse });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};
