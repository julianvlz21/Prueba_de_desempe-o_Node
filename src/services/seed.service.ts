import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import Clinic from "../models/clinic.model.js";
import Warehouse from "../models/warehouse.model.js";
import Medication from "../models/medication.model.js";
import { isValidRole } from "../types/roles.js";
import { AppError } from "../utils/errors.js";

export interface SeedResult {
  inserted: number;
  skipped: number;
  errors: string[];
}

/**
 * Users seeder: espera array de {name,email,password,role?}
 */
export const seedUsersService = async (data: unknown): Promise<SeedResult> => {
  if (!Array.isArray(data)) throw new AppError("JSON debe ser un array de usuarios", 400);
  let inserted = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (let i = 0; i < data.length; i++) {
    const item = data[i] as Record<string, unknown>;
    const name = String(item.name ?? "").trim();
    const email = String(item.email ?? "").trim().toLowerCase();
    const password = String(item.password ?? "");
    const role = item.role ? String(item.role).trim() : "gestor_solicitudes";

    if (!name || !email || !password) {
      errors.push(`[${i}] name, email y password requeridos`);
      skipped++;
      continue;
    }
    if (password.length < 8) {
      errors.push(`[${i}] password debe tener >=8 caracteres`);
      skipped++;
      continue;
    }
    if (!isValidRole(role)) {
      errors.push(`[${i}] role inválido: ${role}`);
      skipped++;
      continue;
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      skipped++;
      continue;
    }

    try {
      const hashed = await bcrypt.hash(password, 10);
      await User.create({ name, email, password: hashed, role: role as never, estado: "activo" });
      inserted++;
    } catch (e: unknown) {
      errors.push(`[${i}] ${(e as Error).message}`);
      skipped++;
    }
  }

  return { inserted, skipped, errors };
};

export const seedClinicsService = async (data: unknown): Promise<SeedResult> => {
  if (!Array.isArray(data)) throw new AppError("JSON debe ser un array de clínicas", 400);
  let inserted = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (let i = 0; i < data.length; i++) {
    const item = data[i] as Record<string, unknown>;
    const nombre = String(item.nombre ?? "").trim();
    const nit = String(item.nit ?? "").trim();
    const direccion = String(item.direccion ?? "").trim();
    const telefono = item.telefono ? String(item.telefono).trim() : null;
    const responsableId = item.responsableId ? Number(item.responsableId) : null;

    if (!nombre || !nit || !direccion) {
      errors.push(`[${i}] nombre, nit y direccion requeridos`);
      skipped++;
      continue;
    }

    const existing = await Clinic.findOne({ where: { nit } });
    if (existing) {
      skipped++;
      continue;
    }

    if (responsableId !== null && Number.isNaN(responsableId)) {
      errors.push(`[${i}] responsableId debe ser numérico`);
      skipped++;
      continue;
    }

    try {
      await Clinic.create({ nombre, nit, direccion, telefono, responsableId, estado: "activa" });
      inserted++;
    } catch (e: unknown) {
      errors.push(`[${i}] ${(e as Error).message}`);
      skipped++;
    }
  }

  return { inserted, skipped, errors };
};

export const seedWarehousesService = async (data: unknown): Promise<SeedResult> => {
  if (!Array.isArray(data)) throw new AppError("JSON debe ser un array de almacenes", 400);
  let inserted = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (let i = 0; i < data.length; i++) {
    const item = data[i] as Record<string, unknown>;
    const nombre = String(item.nombre ?? "").trim();
    const direccion = String(item.direccion ?? "").trim();
    const telefono = item.telefono ? String(item.telefono).trim() : null;

    if (!nombre || !direccion) {
      errors.push(`[${i}] nombre y direccion requeridos`);
      skipped++;
      continue;
    }

    const existing = await Warehouse.findOne({ where: { nombre } });
    if (existing) {
      skipped++;
      continue;
    }

    try {
      await Warehouse.create({ nombre, direccion, telefono, estado: "activo" });
      inserted++;
    } catch (e: unknown) {
      errors.push(`[${i}] ${(e as Error).message}`);
      skipped++;
    }
  }

  return { inserted, skipped, errors };
};

export const seedMedicationsService = async (data: unknown): Promise<SeedResult> => {
  if (!Array.isArray(data)) throw new AppError("JSON debe ser un array de medicamentos", 400);
  let inserted = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (let i = 0; i < data.length; i++) {
    const item = data[i] as Record<string, unknown>;
    const nombre = String(item.nombre ?? "").trim();
    const codigo = String(item.codigo ?? "").trim();
    const descripcion = item.descripcion ? String(item.descripcion).trim() : null;
    const laboratorio = item.laboratorio ? String(item.laboratorio).trim() : null;

    if (!nombre || !codigo) {
      errors.push(`[${i}] nombre y codigo requeridos`);
      skipped++;
      continue;
    }

    const existing = await Medication.findOne({ where: { codigo } });
    if (existing) {
      skipped++;
      continue;
    }

    try {
      await Medication.create({ nombre, codigo, descripcion, laboratorio, estado: "disponible" });
      inserted++;
    } catch (e: unknown) {
      errors.push(`[${i}] ${(e as Error).message}`);
      skipped++;
    }
  }

  return { inserted, skipped, errors };
};
