// models/tedarikci.js
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Tedarikci = sequelize.define(
  "Tedarikci",
  {
    tedarikci_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    tedarikci_adi: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    ulke_kodu: {
      type: DataTypes.STRING(5),
      allowNull: false,
    },
  },
  {
    tableName: "tedarikciler",
    timestamps: false,
  }
);

export default Tedarikci;
