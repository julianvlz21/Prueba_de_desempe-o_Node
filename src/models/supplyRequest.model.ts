import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import Clinic from "./clinic.model.js";
import Medication from "./medication.model.js";
import Warehouse from "./warehouse.model.js";
import User from "./user.model.js";
import type { RequestStatus } from "../types/requestStatus.js";

/**
 * Solicitud de abastecimiento de medicamentos.
 */
export interface SupplyRequestAttributes {
  id: number;
  clinicId: number;
  medicationId: number;
  warehouseId: number;
  quantity: number;
  status: RequestStatus;
  requestedBy: number;
  observaciones: string | null;
}

export type SupplyRequestCreationAttributes = Omit<SupplyRequestAttributes, "id" | "status" | "observaciones"> & Partial<Pick<SupplyRequestAttributes, "status" | "observaciones">>;

@Table({
  tableName: "supply_requests",
  timestamps: true,
  indexes: [{ fields: ["clinicId"] }, { fields: ["status"] }, { fields: ["warehouseId"] }],
})
class SupplyRequest extends Model<SupplyRequestAttributes, SupplyRequestCreationAttributes> implements SupplyRequestAttributes {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @ForeignKey(() => Clinic)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  clinicId!: number;

  @BelongsTo(() => Clinic, "clinicId")
  clinic?: Clinic;

  @ForeignKey(() => Medication)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  medicationId!: number;

  @BelongsTo(() => Medication, "medicationId")
  medication?: Medication;

  @ForeignKey(() => Warehouse)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  warehouseId!: number;

  @BelongsTo(() => Warehouse, "warehouseId")
  warehouse?: Warehouse;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    validate: { min: 1 },
  })
  quantity!: number;

  @Column({
    type: DataType.ENUM(
      "pendiente",
      "aprobada",
      "rechazada",
      "en_transito",
      "entregada",
      "cancelada",
      "anulada"
    ),
    allowNull: false,
    defaultValue: "pendiente",
  })
  status!: RequestStatus;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  requestedBy!: number;

  @BelongsTo(() => User, "requestedBy")
  requester?: User;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  observaciones!: string | null;
}

export default SupplyRequest;
