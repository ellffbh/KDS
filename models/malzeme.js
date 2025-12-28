// models/malzeme.js
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Malzeme = sequelize.define(
  "Malzeme",
  {
    malzeme_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    malzeme_ad: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
  },
  {
    tableName: "malzemeler",
    timestamps: false,
  }
);

export default Malzeme;
