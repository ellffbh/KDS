// routes/skorlamaRoutes.js
import express from "express";
import { getSkorlamaAlternatifleri } from "../controllers/skorlamaController.js";

const router = express.Router();

router.get("/skorlama/malzeme/:malzemeId", getSkorlamaAlternatifleri);

export default router;
