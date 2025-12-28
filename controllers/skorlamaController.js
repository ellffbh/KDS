// controllers/skorlamaController.js
import { sequelize } from "../models/index.js";

export async function getSkorlamaAlternatifleri(req, res) {
  try {
    const malzemeId = Number(req.params.malzemeId);
    if (!Number.isFinite(malzemeId)) {
      return res.status(400).json({ error: "Geçersiz malzeme id" });
    }

    const [rows] = await sequelize.query(
      `
      SELECT
        t.tedarikci_id,
        t.tedarikci_adi                    AS tedarikci_ad,
        t.ulke_kodu                        AS ulke_kodu,

        tm.birim_fiyat                     AS taban_fiyat,
        'EUR'                              AS para_birimi,

        tm.teslim_suresi                   AS taban_teslim_suresi_gun,
        tm.kalite_puani                    AS kalite_puani,

        CASE
          WHEN t.ulke_kodu = 'TR' THEN 350
          WHEN t.ulke_kodu = 'DE' THEN 2000
          WHEN t.ulke_kodu = 'NL' THEN 2400
          WHEN t.ulke_kodu = 'CN' THEN 7900
          WHEN t.ulke_kodu = 'KR' THEN 8600
          WHEN t.ulke_kodu = 'IN' THEN 5100
          ELSE 4000
        END                                AS mesafe_km,

        'Aktif'                            AS durum
      FROM tedarikci_malzeme tm
      JOIN tedarikciler t ON t.tedarikci_id = tm.tedarikci_id
      WHERE tm.malzeme_id = ?
      ORDER BY t.tedarikci_adi ASC;
      `,
      { replacements: [malzemeId] }
    );

    return res.json(rows);
  } catch (err) {
    console.error("getSkorlamaAlternatifleri error:", err);
    return res.status(500).json({ error: "Skorlama verisi alınamadı." });
  }
}
