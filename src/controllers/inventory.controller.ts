import { Request, Response, NextFunction } from "express";
import {
  createInventoryService,
  getAllInventoriesService,
  getInventoryByIdService,
  adjustStockService,
  deleteInventoryService,
} from "../services/inventory.service.js";
import { AppError } from "../utils/errors.js";

export const createInventory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { warehouseId, medicationId, stock, lote, fechaVencimiento } = req.body as {
      warehouseId?: number;
      medicationId?: number;
      stock?: number;
      lote?: string;
      fechaVencimiento?: string;
    };
    const inventory = await createInventoryService({ warehouseId: warehouseId as number, medicationId: medicationId as number, stock, lote, fechaVencimiento });
    res.status(201).json(inventory);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    if ((error as { status?: number }).status === 400 || (error as { status?: number }).status === 409) {
      res.status((error as { status: number }).status).json({ message: (error as Error).message });
      return;
    }
    next(error);
  }
};

export const getInventories = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await getAllInventoriesService(req.query as never);
    res.status(200).json(result);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const getInventoryById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const inventory = await getInventoryByIdService(id);
    res.status(200).json(inventory);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const adjustStock = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const { delta, lote, fechaVencimiento } = req.body as { delta?: number; lote?: string; fechaVencimiento?: string };
    const inventory = await adjustStockService(id, { delta: delta as number, lote, fechaVencimiento });
    res.status(200).json(inventory);
  } catch (error: unknown) {
    if (error instanceof AppError || (error as { status?: number }).status) {
      const status = (error as { status: number }).status || 400;
      res.status(status).json({ message: (error as Error).message });
      return;
    }
    next(error);
  }
};

export const deleteInventory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    await deleteInventoryService(id);
    res.status(200).json({ message: "Inventario eliminado" });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};
