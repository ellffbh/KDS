// routes/rotaRoutes.js
import express from "express";
import { getRotaOzet } from "../controllers/rotaController.js";

const router = express.Router();

// /api/rota/ozet?yil=2025
router.get("/rota/ozet", getRotaOzet);

export default router;
