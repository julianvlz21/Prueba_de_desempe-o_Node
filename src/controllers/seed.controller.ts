import { Request, Response, NextFunction } from "express";
import { seedUsersService, seedClinicsService, seedWarehousesService, seedMedicationsService } from "../services/seed.service.js";
import { AppError } from "../utils/errors.js";

const parseJsonFile = (file?: Express.Multer.File): unknown => {
  if (!file) throw new AppError("Archivo file es requerido (campo 'file')", 400);
  try {
    const content = file.buffer.toString("utf-8");
    return JSON.parse(content);
  } catch {
    throw new AppError("JSON inválido en archivo", 400);
  }
};

export const seedUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = parseJsonFile((req as unknown as { file?: Express.Multer.File }).file);
    const result = await seedUsersService(data);
    res.status(201).json({ message: "Seed users completado", ...result });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const seedClinics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = parseJsonFile((req as unknown as { file?: Express.Multer.File }).file);
    const result = await seedClinicsService(data);
    res.status(201).json({ message: "Seed clinics completado", ...result });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const seedWarehouses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = parseJsonFile((req as unknown as { file?: Express.Multer.File }).file);
    const result = await seedWarehousesService(data);
    res.status(201).json({ message: "Seed warehouses completado", ...result });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const seedMedications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = parseJsonFile((req as unknown as { file?: Express.Multer.File }).file);
    const result = await seedMedicationsService(data);
    res.status(201).json({ message: "Seed medications completado", ...result });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};
