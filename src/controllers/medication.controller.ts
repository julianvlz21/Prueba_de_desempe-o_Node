import { Request, Response, NextFunction } from "express";
import {
  createMedicationService,
  getAllMedicationsService,
  getMedicationByIdService,
  updateMedicationService,
  deleteMedicationService,
} from "../services/medication.service.js";
import { AppError } from "../utils/errors.js";

export const createMedication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { nombre, codigo, descripcion, laboratorio } = req.body as {
      nombre?: string;
      codigo?: string;
      descripcion?: string;
      laboratorio?: string;
    };
    const medication = await createMedicationService({ nombre: nombre ?? "", codigo: codigo ?? "", descripcion, laboratorio });
    res.status(201).json(medication);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const getMedications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await getAllMedicationsService(req.query as never);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getMedicationById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const medication = await getMedicationByIdService(id);
    res.status(200).json(medication);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const updateMedication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const medication = await updateMedicationService(id, req.body as never);
    res.status(200).json(medication);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const deleteMedication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const medication = await deleteMedicationService(id);
    res.status(200).json({ message: "Medicamento eliminado lógicamente", medication });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};
