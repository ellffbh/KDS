import { sequelize } from "../models/index.js";

function linearRegression(points) {
  // points: [{x:number, y:number}]
  if (!points || points.length < 2) return null;

  const n = points.length;
  const sumX = points.reduce((s, p) => s + p.x, 0);
  const sumY = points.reduce((s, p) => s + p.y, 0);
  const meanX = sumX / n;
  const meanY = sumY / n;

  let num = 0; // covariance
  let den = 0; // variance
  for (const p of points) {
    num += (p.x - meanX) * (p.y - meanY);
    den += (p.x - meanX) ** 2;
  }
  if (den === 0) return null;

  const slope = num / den;
  const intercept = meanY - slope * meanX;

  return { slope, intercept };
}

export async function getAnaliz2025(req, res) {
  try {
    const yil = 2025;

    // TOP 3 ÜLKE
    const [ulkeTop3] = await sequelize.query(
      `
      SELECT
        t.ulke_kodu,
        SUM(te.toplam_fiyat) AS toplam
      FROM tedarik_edilenler te
      JOIN tedarikciler t ON t.tedarikci_id = te.tedarikci_id
      WHERE te.yil = ?
      GROUP BY t.ulke_kodu
      ORDER BY toplam DESC
      LIMIT 3;
      `,
      { replacements: [yil] }
    );

    // TOP 3 MALZEME
    const [malzemeTop3] = await sequelize.query(
      `
      SELECT
        m.malzeme_ad,
        SUM(te.toplam_fiyat) AS toplam
      FROM tedarik_edilenler te
      JOIN malzemeler m ON m.malzeme_id = te.malzeme_id
      WHERE te.yil = ?
      GROUP BY m.malzeme_ad
      ORDER BY toplam DESC
      LIMIT 3;
      `,
      { replacements: [yil] }
    );

    res.json({ yil, ulkeTop3, malzemeTop3 });
  } catch (err) {
    console.error("analiz error:", err);
    res.status(500).json({ error: "Analiz verisi alınamadı." });
  }
}

// YENİ: yıllara göre ithalat maliyeti trendi + 2026 tahmin
export async function getIthalatTrend(req, res) {
  try {
    const [rows] = await sequelize.query(`
      SELECT
        te.yil AS yil,
        SUM(te.toplam_fiyat) AS toplam_maliyet
      FROM tedarik_edilenler te
      GROUP BY te.yil
      ORDER BY te.yil;
    `);

    const series = (rows || [])
      .map((r) => ({
        yil: Number(r.yil),
        toplam_maliyet: Number(r.toplam_maliyet || 0),
      }))
      .filter((r) => Number.isFinite(r.yil) && Number.isFinite(r.toplam_maliyet));

    // regresyon için noktalar
    const points = series.map((r) => ({ x: r.yil, y: r.toplam_maliyet }));
    const model = linearRegression(points);

    let tahmin_2026 = null;
    if (model) {
      tahmin_2026 = model.slope * 2026 + model.intercept;
      // negatif tahmin saçma, 0'a çek
      if (!Number.isFinite(tahmin_2026) || tahmin_2026 < 0) tahmin_2026 = 0;
      tahmin_2026 = Number(tahmin_2026.toFixed(2));
    }

    res.json({
      series,
      tahmin_2026,
      model,
    });
  } catch (err) {
    console.error("ithalat trend error:", err);
    res.status(500).json({ error: "İthalat trend verisi alınamadı." });
  }
}
