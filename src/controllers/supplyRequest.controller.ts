import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth.middleware.js";
import {
  createSupplyRequestService,
  getAllRequestsService,
  getHistoryService,
  getRequestsByClinicService,
  getRequestByIdService,
  updateStatusService,
  annulRequestService,
} from "../services/supplyRequest.service.js";
import { AppError } from "../utils/errors.js";

export const createRequest = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { clinicId, medicationId, warehouseId, quantity, observaciones } = req.body as {
      clinicId?: number;
      medicationId?: number;
      warehouseId?: number;
      quantity?: number;
      observaciones?: string;
    };

    if (!req.user) {
      res.status(401).json({ message: "No autenticado" });
      return;
    }

    const request = await createSupplyRequestService(
      { clinicId: clinicId as number, medicationId: medicationId as number, warehouseId: warehouseId as number, quantity: quantity as number, observaciones },
      req.user.id
    );

    res.status(201).json(request);
  } catch (error: unknown) {
    if (error instanceof AppError || (error as { status?: number }).status) {
      const status = (error as { status: number }).status || 400;
      res.status(status).json({ message: (error as Error).message });
      return;
    }
    next(error);
  }
};

export const getRequests = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await getAllRequestsService(req.query as never);
    res.status(200).json(result);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const getHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await getHistoryService(req.query as never);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getRequestsByClinic = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const clinicId = Number(req.params.clinicId);
    if (Number.isNaN(clinicId)) {
      res.status(400).json({ message: "clinicId debe ser numérico" });
      return;
    }
    const result = await getRequestsByClinicService(clinicId, req.query as never);
    res.status(200).json(result);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const getRequestById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const request = await getRequestByIdService(id);
    res.status(200).json(request);
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};

export const updateStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const { status, observaciones } = req.body as { status?: string; observaciones?: string };
    const request = await updateStatusService(id, status as string, observaciones);
    res.status(200).json(request);
  } catch (error: unknown) {
    if (error instanceof AppError || (error as { status?: number }).status) {
      const status = (error as { status: number }).status || 400;
      res.status(status).json({ message: (error as Error).message });
      return;
    }
    next(error);
  }
};

export const annulRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "id debe ser numérico" });
      return;
    }
    const request = await annulRequestService(id);
    res.status(200).json({ message: "Solicitud anulada", request });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    next(error);
  }
};
