/**
 * Error con status HTTP para control centralizado.
 */
export class AppError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
    this.name = "AppError";
  }
}

/**
 * Helper para crear error 400/401/403/404/409.
 */
export const createError = (message: string, status: number): AppError => new AppError(message, status);
