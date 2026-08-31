/**
 * Barrel de modelos y definición centralizada de asociaciones.
 * Evita ciclos importando todos y declarando hasMany/belongsTo aquí si fuese necesario.
 */
export { default as User } from "./user.model.js";
export { default as Clinic } from "./clinic.model.js";
export { default as Warehouse } from "./warehouse.model.js";
export { default as Medication } from "./medication.model.js";
export { default as Inventory } from "./inventory.model.js";
export { default as SupplyRequest } from "./supplyRequest.model.js";

import User from "./user.model.js";
import Clinic from "./clinic.model.js";
import Warehouse from "./warehouse.model.js";
import Medication from "./medication.model.js";
import Inventory from "./inventory.model.js";
import SupplyRequest from "./supplyRequest.model.js";

export const allModels = [User, Clinic, Warehouse, Medication, Inventory, SupplyRequest] as const;

/**
 * Inicializa asociaciones después de que los modelos estén registrados en Sequelize.
 * Debe llamarse después de `new Sequelize({models: [...allModels]})`.
 */
export const initAssociations = (): void => {
  // Clinic -> User (responsable) — BelongsTo ya definido vía decorador en Clinic, solo faltan hasMany
  User.hasMany(Clinic, { foreignKey: "responsableId", as: "clinicsResponsible" });

  // Inventory
  Warehouse.hasMany(Inventory, { foreignKey: "warehouseId", as: "inventories" });
  Medication.hasMany(Inventory, { foreignKey: "medicationId", as: "inventories" });

  // SupplyRequest
  Clinic.hasMany(SupplyRequest, { foreignKey: "clinicId", as: "requests" });
  Medication.hasMany(SupplyRequest, { foreignKey: "medicationId", as: "requests" });
  Warehouse.hasMany(SupplyRequest, { foreignKey: "warehouseId", as: "requests" });
  User.hasMany(SupplyRequest, { foreignKey: "requestedBy", as: "requestsCreated" });
};
