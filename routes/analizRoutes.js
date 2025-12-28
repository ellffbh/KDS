import express from "express";
import { getAnaliz2025, getIthalatTrend } from "../controllers/analizController.js";

const router = express.Router();

router.get("/analizler/2025", getAnaliz2025);

// yeni endpoint
router.get("/analizler/ithalat-trend", getIthalatTrend);

export default router;
