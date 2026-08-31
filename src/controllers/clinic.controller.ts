import { Request, Response, NextFunction } from "express";
import {
  createClinicService,
  getAllClinicsService,
  getClinicByIdService,
  updateClinicService,
  deleteClinicService,
} from "../services/clinic.service.js";
import { AppError } from "../utils/errors.js";

export const createClinic = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { nombre, nit, direccion, telefono, responsableId } = req.body as {
      nombre?: string;
      nit?: string;
      direccion?: string;
      telefono?: string;
      responsableId?: number;
    };

    const clinic = await createClinicService({ nombre: nombre ?? "", nit: nit ?? "", direccion: direccion ?? "", telefono, responsableId });

    res.status(201).json(clinic);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const getClinics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await getAllClinicsService(req.query as never);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getClinicById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const clinic = await getClinicByIdService(id);
    res.status(200).json(clinic);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const updateClinic = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const clinic = await updateClinicService(id, req.body as never);
    res.status(200).json(clinic);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const deleteClinic = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const clinic = await deleteClinicService(id);
    res.status(200).json({ message: "Clínica eliminada lógicamente", clinic });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};
