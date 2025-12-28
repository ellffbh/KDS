// models/tedarikciMalzeme.js
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Tedarikci from "./tedarikci.js";
import Malzeme from "./malzeme.js";

const TedarikciMalzeme = sequelize.define(
  "TedarikciMalzeme",
  {
    tm_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    tedarikci_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    malzeme_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    birim_fiyat: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    teslim_suresi: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    kalite_puani: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "tedarikci_malzeme",
    timestamps: false,
  }
);

// ilişkiler
TedarikciMalzeme.belongsTo(Tedarikci, { foreignKey: "tedarikci_id" });
TedarikciMalzeme.belongsTo(Malzeme, { foreignKey: "malzeme_id" });

export default TedarikciMalzeme;
