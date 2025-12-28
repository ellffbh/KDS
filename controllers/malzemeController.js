// controllers/malzemeController.js
import { sequelize } from "../models/index.js";

/**
 * GET /api/malzemeler
 * Frontend şunu bekliyor: malzeme_id, kod, ad
 * Senin DB'de muhtemelen: malzeme_id, malzeme_ad var.
 * Kod yoksa biz üretiriz: M-001 gibi.
 */
export async function getMalzemeler(req, res) {
  try {
    const [rows] = await sequelize.query(`
      SELECT malzeme_id, malzeme_ad
      FROM malzemeler
      ORDER BY malzeme_ad ASC;
    `);

    const mapped = rows.map((m) => ({
      malzeme_id: m.malzeme_id,
      kod: `M-${String(m.malzeme_id).padStart(3, "0")}`,
      ad: m.malzeme_ad,
    }));

    return res.json(mapped);
  } catch (err) {
    console.error("getMalzemeler error:", err);
    return res.status(500).json({ error: "Malzemeler alınamadı." });
  }
}
