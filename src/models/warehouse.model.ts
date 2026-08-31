import { Table, Column, Model, DataType, PrimaryKey, AutoIncrement } from "sequelize-typescript";

/**
 * Almacén que guarda inventario de medicamentos.
 */
export interface WarehouseAttributes {
  id: number;
  nombre: string;
  direccion: string;
  telefono: string | null;
  estado: string;
}

export type WarehouseCreationAttributes = Omit<WarehouseAttributes, "id" | "estado" | "telefono"> & Partial<Pick<WarehouseAttributes, "estado" | "telefono">>;

@Table({
  tableName: "warehouses",
  timestamps: true,
})
class Warehouse extends Model<WarehouseAttributes, WarehouseCreationAttributes> implements WarehouseAttributes {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    unique: true,
  })
  nombre!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  direccion!: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
  })
  telefono!: string | null;

  @Column({
    type: DataType.ENUM("activo", "inactivo", "eliminado"),
    allowNull: false,
    defaultValue: "activo",
  })
  estado!: string;
}

export default Warehouse;
