import { sequelize } from "../models/index.js";

export async function getYilRaporu(req, res) {
  try {
    const yil = Number(req.params.yil);
    if (!Number.isFinite(yil)) return res.status(400).json({ error: "Geçersiz yıl" });

    // Seçilen yılda malzeme bazlı toplam miktar
    const [grafik] = await sequelize.query(
      `
      SELECT m.malzeme_id,
             m.malzeme_ad,
             SUM(te.tedarik_miktari) AS toplam
      FROM tedarik_edilenler te
      JOIN malzemeler m ON m.malzeme_id = te.malzeme_id
      WHERE te.yil = ?
      GROUP BY m.malzeme_id, m.malzeme_ad
      ORDER BY toplam DESC;
      `,
      { replacements: [yil] }
    );

    const top2 = grafik.slice(0, 2);

    const [son3YilTop] = await sequelize.query(
      `
      SELECT m.malzeme_id,
             m.malzeme_ad,
             SUM(te.tedarik_miktari) AS toplam
      FROM tedarik_edilenler te
      JOIN malzemeler m ON m.malzeme_id = te.malzeme_id
      WHERE te.yil BETWEEN ? AND ?
      GROUP BY m.malzeme_id, m.malzeme_ad
      ORDER BY toplam DESC
      LIMIT 1;
      `,
      { replacements: [yil - 2, yil] }
    );

    res.json({
      yil,
      metric: "tedarik_miktari",
      metricLabel: "Toplam Tedarik Miktarı",
      grafik,
      top2,
      son3YilTop: son3YilTop?.[0] ?? null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Rapor alınamadı." });
  }
}

export async function getTedarikciYogunlasma(req, res) {
  try {
    const yil = Number(req.query.yil);
    if (!Number.isFinite(yil)) {
      return res.status(400).json({ error: "Geçersiz yıl" });
    }

    // Seçilen yıl: tedarikçi bazlı toplam maliyet
    const [rows] = await sequelize.query(
      `
      SELECT t.tedarikci_id,
             t.tedarikci_adi,
             SUM(te.toplam_fiyat) AS toplam
      FROM tedarik_edilenler te
      JOIN tedarikciler t ON t.tedarikci_id = te.tedarikci_id
      WHERE te.yil = ?
      GROUP BY t.tedarikci_id, t.tedarikci_adi
      ORDER BY toplam DESC;
      `,
      { replacements: [yil] }
    );

    if (!rows.length) {
      return res.json({
        yil,
        ilk3_oran: 0,
        degisim_yoy: 0,
        ilk3: []
      });
    }

    const genelToplam = rows.reduce((s, r) => s + Number(r.toplam), 0);

    const ilk3Rows = rows.slice(0, 3);
    const ilk3Toplam = ilk3Rows.reduce((s, r) => s + Number(r.toplam), 0);

    const ilk3_oran = Math.round((ilk3Toplam / genelToplam) * 100);

    // Geçen yıl için aynı hesap
    const [prevRows] = await sequelize.query(
      `
      SELECT t.tedarikci_id,
             SUM(te.toplam_fiyat) AS toplam
      FROM tedarik_edilenler te
      JOIN tedarikciler t ON t.tedarikci_id = te.tedarikci_id
      WHERE te.yil = ?
      GROUP BY t.tedarikci_id;
      `,
      { replacements: [yil - 1] }
    );

    let degisim_yoy = 0;

    if (prevRows.length) {
      const prevGenel = prevRows.reduce((s, r) => s + Number(r.toplam), 0);
      const prevTop3 = prevRows
        .sort((a, b) => b.toplam - a.toplam)
        .slice(0, 3)
        .reduce((s, r) => s + Number(r.toplam), 0);

      const prevOran = (prevTop3 / prevGenel) * 100;
      degisim_yoy = Math.round(((ilk3_oran - prevOran) / prevOran) * 100);
    }

    res.json({
      yil,
      ilk3_oran,
      degisim_yoy,
      ilk3: ilk3Rows.map(r => ({
        tedarikci_adi: r.tedarikci_adi,
        oran: Math.round((r.toplam / genelToplam) * 100)
      }))
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Yoğunlaşma raporu alınamadı." });
  }
}
export async function getMalzemeTedarikciDagilim(req, res) {
  try {
    const yil = Number(req.query.yil);
    const malzemeId = Number(req.query.malzeme_id);

    if (!Number.isFinite(yil) || !Number.isFinite(malzemeId)) {
      return res.status(400).json({ error: "Geçersiz parametre" });
    }

    const [rows] = await sequelize.query(
      `
      SELECT
        m.malzeme_ad,
        t.tedarikci_adi,
        t.ulke_kodu,
        SUM(te.tedarik_miktari) AS miktar
      FROM tedarik_edilenler te
      JOIN tedarikciler t ON t.tedarikci_id = te.tedarikci_id
      JOIN malzemeler m ON m.malzeme_id = te.malzeme_id
      WHERE te.yil = ? AND te.malzeme_id = ?
      GROUP BY m.malzeme_ad, t.tedarikci_adi, t.ulke_kodu
      ORDER BY miktar DESC;
      `,
      { replacements: [yil, malzemeId] }
    );

    if (!rows.length) {
      return res.json({
        yil,
        malzeme_id: malzemeId,
        malzeme_ad: null,
        dagilim: []
      });
    }

    const toplam = rows.reduce((s, r) => s + Number(r.miktar), 0);

    res.json({
      yil,
      malzeme_id: malzemeId,
      malzeme_ad: rows[0].malzeme_ad,
      toplam,
      dagilim: rows.map(r => ({
        tedarikci_adi: r.tedarikci_adi,
        ulke: r.ulke_kodu,
        miktar: Number(r.miktar),
        oran: Math.round((Number(r.miktar) / toplam) * 100)
      }))
    });
  } catch (err) {
    console.error("getMalzemeTedarikciDagilim error:", err);
    res.status(500).json({ error: "Malzeme tedarikçi dağılımı alınamadı." });
  }
}
