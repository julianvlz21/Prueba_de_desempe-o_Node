import { Table, Column, Model, DataType, PrimaryKey, AutoIncrement } from "sequelize-typescript";
import type { Role } from "../types/roles.js";

/**
 * Usuario del sistema con rol y estado para soft-delete.
 */
export interface UserAttributes {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  estado: string;
}

export type UserCreationAttributes = Omit<UserAttributes, "id" | "role" | "estado"> & Partial<Pick<UserAttributes, "role" | "estado">>;

@Table({
  tableName: "users",
  timestamps: true,
})
class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
  })
  id!: number;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  name!: string;

  @Column({
    type: DataType.STRING(100),
    unique: true,
    allowNull: false,
  })
  email!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  password!: string;

  @Column({
    type: DataType.ENUM("administrador", "gestor_solicitudes"),
    allowNull: false,
    defaultValue: "gestor_solicitudes",
  })
  role!: Role;

  @Column({
    type: DataType.ENUM("activo", "inactivo", "eliminado"),
    allowNull: false,
    defaultValue: "activo",
  })
  estado!: string;
}

export default User;
