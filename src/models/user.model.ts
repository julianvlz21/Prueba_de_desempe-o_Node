import { Table, Column, Model, DataType, PrimaryKey, AutoIncrement } from "sequelize-typescript";

export interface UserAttributes {
  id: number;
  name: string;
  email: string;
  password: string;
}

export type UserCreationAttributes = Omit<UserAttributes, "id">;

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
}

export default User;
