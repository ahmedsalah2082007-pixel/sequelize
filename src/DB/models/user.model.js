import { DataTypes } from "sequelize";
import { sequelize } from "../connection.js";

export const User = sequelize.define(
  "user",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING },
    email: {
      type: DataTypes.STRING,
      unique: true,
      validate: { isEmail: { msg: "Invalid email format." } },
    },
    password: {
      type: DataTypes.STRING,
      validate: {
        checkPasswordLength(value) {
          if (value.length <= 6) {
            throw new Error("Password must be greater than 6 characters.");
          }
        },
      },
    },
    role: { type: DataTypes.ENUM("user", "admin"), defaultValue: "user" },
  },
  {
    hooks: {
      beforeCreate(user) {
        user.checkNameLength();
      },
    },
  }
);

User.prototype.checkNameLength = function () {
  if (!this.name || this.name.length <= 2) {
    const error = new Error("Name must be greater than 2 characters.");
    error.status = 400;
    throw error;
  }
};
