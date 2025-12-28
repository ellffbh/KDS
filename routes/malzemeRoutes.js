// routes/malzemeRoutes.js
import express from "express";
import { getMalzemeler } from "../controllers/malzemeController.js";

const router = express.Router();

router.get("/malzemeler", getMalzemeler);

export default router;
