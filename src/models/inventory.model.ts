import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
  Index,
} from "sequelize-typescript";
import Warehouse from "./warehouse.model.js";
import Medication from "./medication.model.js";

/**
 * Inventario: stock de un medicamento en un almacén específico.
 * Unique composite (warehouseId, medicationId).
 */
export interface InventoryAttributes {
  id: number;
  warehouseId: number;
  medicationId: number;
  stock: number;
  lote: string | null;
  fechaVencimiento: Date | null;
}

export type InventoryCreationAttributes = Omit<InventoryAttributes, "id" | "stock" | "lote" | "fechaVencimiento"> & Partial<Pick<InventoryAttributes, "stock" | "lote" | "fechaVencimiento">>;

@Table({
  tableName: "inventories",
  timestamps: true,
  indexes: [{ unique: true, fields: ["warehouseId", "medicationId"] }],
})
class Inventory extends Model<InventoryAttributes, InventoryCreationAttributes> implements InventoryAttributes {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @ForeignKey(() => Warehouse)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  warehouseId!: number;

  @BelongsTo(() => Warehouse, "warehouseId")
  warehouse?: Warehouse;

  @ForeignKey(() => Medication)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  medicationId!: number;

  @BelongsTo(() => Medication, "medicationId")
  medication?: Medication;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: { min: 0 },
  })
  stock!: number;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
  })
  lote!: string | null;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  fechaVencimiento!: Date | null;
}

export default Inventory;
