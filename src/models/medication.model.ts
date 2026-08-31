import { Table, Column, Model, DataType, PrimaryKey, AutoIncrement } from "sequelize-typescript";

/**
 * Medicamento o insumo médico.
 */
export interface MedicationAttributes {
  id: number;
  nombre: string;
  codigo: string;
  descripcion: string | null;
  laboratorio: string | null;
  estado: string;
}

export type MedicationCreationAttributes = Omit<MedicationAttributes, "id" | "estado" | "descripcion" | "laboratorio"> & Partial<Pick<MedicationAttributes, "estado" | "descripcion" | "laboratorio">>;

@Table({
  tableName: "medications",
  timestamps: true,
  indexes: [{ unique: true, fields: ["codigo"] }],
})
class Medication extends Model<MedicationAttributes, MedicationCreationAttributes> implements MedicationAttributes {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  nombre!: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    unique: true,
  })
  codigo!: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  descripcion!: string | null;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  laboratorio!: string | null;

  @Column({
    type: DataType.ENUM("disponible", "no_disponible", "eliminado"),
    allowNull: false,
    defaultValue: "disponible",
  })
  estado!: string;
}

export default Medication;
