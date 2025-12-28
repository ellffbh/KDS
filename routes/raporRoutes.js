import express from "express";
import {
  getYilRaporu,
  getTedarikciYogunlasma,
  getMalzemeTedarikciDagilim
} from "../controllers/raporController.js";


const router = express.Router();

router.get("/yil/:yil", getYilRaporu);
router.get("/tedarikci-yogunlasma", getTedarikciYogunlasma);
router.get("/malzeme-tedarikci", getMalzemeTedarikciDagilim);


export default router;
