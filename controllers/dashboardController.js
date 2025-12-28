import { Sequelize } from "sequelize";
import { Tedarikci, Malzeme, TedarikEdilenler } from "../models/index.js";

export async function getKartlar(req, res) {
  try {
    // yıl parametresi: /api/dashboard/kartlar?yil=2025
    const yil = Number(req.query.yil ?? 2025);

    const [
      tedarikciSayisi,
      malzemeSayisi,
      ulkeSayisi,
      tedarikKaydiSayisi,
      yilToplamMaliyet,
    ] = await Promise.all([
      Tedarikci.count(),
      Malzeme.count(),
      Tedarikci.count({ distinct: true, col: "ulke_kodu" }),
      TedarikEdilenler.count({ where: { yil } }),
      TedarikEdilenler.sum("toplam_fiyat", { where: { yil } }),
    ]);

    res.json({
      yil,
      tedarikciSayisi,
      malzemeSayisi,
      ulkeSayisi,
      tedarikKaydiSayisi,
      yilToplamMaliyet: Number(yilToplamMaliyet ?? 0),
      paraBirimi: "—", // Şimdilik para birimi tablon yok, istersen ekleriz.
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Dashboard kartları alınamadı." });
  }
}
