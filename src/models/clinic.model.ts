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
import User from "./user.model.js";

/**
 * Clínica o centro de atención con NIT único.
 */
export interface ClinicAttributes {
  id: number;
  nombre: string;
  nit: string;
  direccion: string;
  telefono: string | null;
  responsableId: number | null;
  estado: string;
}

export type ClinicCreationAttributes = Omit<ClinicAttributes, "id" | "estado" | "telefono" | "responsableId"> & Partial<Pick<ClinicAttributes, "estado" | "telefono" | "responsableId">>;

@Table({
  tableName: "clinics",
  timestamps: true,
  indexes: [{ unique: true, fields: ["nit"] }],
})
class Clinic extends Model<ClinicAttributes, ClinicCreationAttributes> implements ClinicAttributes {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  nombre!: string;

  @Index({ unique: true })
  @Column({
    type: DataType.STRING(20),
    allowNull: false,
    unique: true,
  })
  nit!: string;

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

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  responsableId!: number | null;

  @BelongsTo(() => User, "responsableId")
  responsable?: User;

  @Column({
    type: DataType.ENUM("activa", "inactiva", "eliminada"),
    allowNull: false,
    defaultValue: "activa",
  })
  estado!: string;
}

export default Clinic;
