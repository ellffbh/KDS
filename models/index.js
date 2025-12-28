// models/index.js
import sequelize from "../config/db.js";

import Tedarikci from "./tedarikci.js";
import Malzeme from "./malzeme.js";
import TedarikciMalzeme from "./tedarikciMalzeme.js";
import TedarikEdilenler from "./tedarikEdilenler.js";

export {
  sequelize,
  Tedarikci,
  Malzeme,
  TedarikciMalzeme,
  TedarikEdilenler,
};
