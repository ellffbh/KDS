import express from "express";
import { getKartlar } from "../controllers/dashboardController.js";

const router = express.Router();

// Ana sayfa kart verileri
router.get("/kartlar", getKartlar);

export default router;
