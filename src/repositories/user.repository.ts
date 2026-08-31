import User, { UserCreationAttributes } from "../models/user.model.js";

export const findByEmail = async (email: string): Promise<User | null> => {
  return User.findOne({ where: { email } });
};

export const findById = async (id: number): Promise<User | null> => {
  return User.findByPk(id);
};

export const create = async (data: UserCreationAttributes): Promise<User> => {
  return User.create(data);
};

export const findAll = async (): Promise<User[]> => {
  return User.findAll({
    attributes: { exclude: ["password"] },
  });
};
