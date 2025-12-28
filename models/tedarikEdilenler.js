// models/tedarikEdilenler.js
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Tedarikci from "./tedarikci.js";
import Malzeme from "./malzeme.js";

const TedarikEdilenler = sequelize.define(
  "TedarikEdilenler",
  {
    te_id: {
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
    ay: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    yil: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    teslim_suresi: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    toplam_fiyat: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
  },
  {
    tableName: "tedarik_edilenler",
    timestamps: false,
  }
  
);

TedarikEdilenler.belongsTo(Tedarikci, { foreignKey: "tedarikci_id" });
TedarikEdilenler.belongsTo(Malzeme, { foreignKey: "malzeme_id" });

export default TedarikEdilenler;
