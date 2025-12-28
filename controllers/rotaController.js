// controllers/rotaController.js
import { sequelize } from "../models/index.js";

/**
 * GET /api/rota/ozet?yil=2025
 * Harita + ülke pasta grafiği için:
 * - Ülke kodu
 * - Tedarikçi adı
 * - O tedarikçiden alınan malzemeler (liste)
 * - Seçilen yılda toplam tedarik miktarı (ülke payı/pasta için)
 *
 * Not: Uzaklık/koordinat yoksa şimdilik null dönüyoruz.
 */
export async function getRotaOzet(req, res) {
  try {
    const yil = Number(req.query.yil || new Date().getFullYear());
    if (!Number.isFinite(yil)) return res.status(400).json({ error: "Geçersiz yıl" });

    // Tedarikçi bazında: ülke, ad, toplam miktar (seçilen yıl)
    const [tedarikciRows] = await sequelize.query(
      `
      SELECT
        t.tedarikci_id,
        t.tedarikci_adi,
        t.ulke_kodu,
        COALESCE(SUM(te.tedarik_miktari), 0) AS toplam_miktar
      FROM tedarikciler t
      LEFT JOIN tedarik_edilenler te
        ON te.tedarikci_id = t.tedarikci_id
       AND te.yil = ?
      GROUP BY t.tedarikci_id, t.tedarikci_adi, t.ulke_kodu
      ORDER BY toplam_miktar DESC, t.tedarikci_adi ASC;
      `,
      { replacements: [yil] }
    );

    // Her tedarikçi için malzeme listesini çekelim (çok büyük veri değil, demo için yeter)
    const result = [];
    for (const t of tedarikciRows) {
      const [malzRows] = await sequelize.query(
        `
        SELECT DISTINCT m.malzeme_ad
        FROM tedarik_edilenler te
        JOIN malzemeler m ON m.malzeme_id = te.malzeme_id
        WHERE te.tedarikci_id = ? AND te.yil = ?
        ORDER BY m.malzeme_ad ASC;
        `,
        { replacements: [t.tedarikci_id, yil] }
      );

      result.push({
        tedarikci_id: t.tedarikci_id,
        tedarikci_adi: t.tedarikci_adi,
        ulke_kodu: t.ulke_kodu,
        toplam_miktar: Number(t.toplam_miktar || 0),
        malzemeler: malzRows.map(x => x.malzeme_ad),
        // Şimdilik: ülkeleri belirleyince bunu aktif edeceğiz
        mesafe_km: null,
        // İleride koordinat eklersen buraya
        lat: null,
        lon: null
      });
    }

    return res.json({ yil, tedarikciler: result });
  } catch (err) {
    console.error("getRotaOzet error:", err);
    return res.status(500).json({ error: "Rota özeti alınamadı." });
  }
}
