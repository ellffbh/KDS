import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import { sequelize } from "./models/index.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import raporRoutes from "./routes/raporRoutes.js";
import malzemeRoutes from "./routes/malzemeRoutes.js";
import skorlamaRoutes from "./routes/skorlamaRoutes.js";
import rotaRoutes from "./routes/rotaRoutes.js";
import analizRoutes from "./routes/analizRoutes.js";





const app = express();

app.use(cors());
app.use(express.json());

// root
app.get("/", (_req, res) => res.redirect("/anasayfa"));


// view
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log("APP LOADED:", __filename);


app.get("/anasayfa", (_req, res) => {
  res.sendFile(path.join(__dirname, "views", "anasayfa.html"));
});

app.get("/tedarik-raporlari", (_req, res) => {
  res.sendFile(path.join(__dirname, "views", "tedarikRaporlari.html"));
});

app.get("/tedarikci-skorlama", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "tedarikciSkorlama.html"));
  });

  app.get("/rota-liman", (_req, res) => {
  console.log("HIT /rota-liman");
  res.sendFile(path.join(__dirname, "views", "rotaLiman.html"));
});

app.get("/analizler", (_req, res) => {
  res.sendFile(path.join(__dirname, "views", "analizler.html"));
});



// api
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/raporlar", raporRoutes);
app.use("/api", malzemeRoutes);
app.use("/api", skorlamaRoutes);
app.use("/api", rotaRoutes);
app.use("/api", analizRoutes);



// health
app.get("/health", (_req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await sequelize.authenticate();
    console.log("DB bağlantısı OK.");
    app.listen(PORT, () => console.log(`Server ${PORT} portunda.`));
  } catch (e) {
    console.error("DB bağlantı hatası:", e.message);
    process.exit(1);
  }
})();
