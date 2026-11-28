import { Kart, KartBasligi, Kutu, SayfaBasi, Secim, TabloKutusu } from "@/components/ui";
import { degisim, sayi, tl, tlTam, yuzde } from "@/lib/bicim";
import { SatisYok } from "@/components/SatisYok";
import { oturum, veri } from "@/lib/oturum";
import { gun } from "@/lib/veri";

export const metadata = { title: "Şubeler" };

export default async function Subeler() {
  const { firma } = await oturum();
  if (!firma.ornek) return <SatisYok ekran="Şubeler" />;
  const v = await veri();
  const subeler = v.subeler();
  const ozet = v.gunOzeti();
  const buyuyen = subeler.filter((s) => s.degisim > 0).length;
  const enCokBuyuyen = subeler.reduce((a, b) => (b.degisim > a.degisim ? b : a));
  const enCokDusen = subeler.reduce((a, b) => (b.degisim < a.degisim ? b : a));

  return (
    <>
      <SayfaBasi
        ust={`Şubeler · ${gun.etiket}`}
        baslik={`${subeler.length} şubeden ${buyuyen} tanesi dün büyüdü`}
      >
        <Secim secenekler={["Dün", "Bu hafta", "Bu ay"]} secili="Dün" />
      </SayfaBasi>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-[18px]">
        <Kutu
          kucuk
          ton="mint"
          etiket="En çok satan"
          deger={subeler[0].ad}
          alt={`${tlTam(subeler[0].ciro)} · ${sayi(subeler[0].fis)} fiş`}
        />
        <Kutu
          kucuk
          ton="sky"
          etiket="En çok büyüyen"
          deger={enCokBuyuyen.ad}
          alt={`Geçen cumadan ${yuzde(enCokBuyuyen.degisim)} fazla`}
        />
        {enCokDusen.degisim < 0 && (
          <Kutu
            kucuk
            ton="peach"
            etiket="Bakman gereken"
            deger={enCokDusen.ad}
            alt={`Geçen cumadan ${yuzde(-enCokDusen.degisim)} az`}
          />
        )}
      </div>

      <Kart className="px-3 pb-2.5">
        <div className="px-3 pb-2.5">
          <KartBasligi>Bütün şubeler</KartBasligi>
        </div>
        <TabloKutusu>
          <table className="tablo">
            <thead>
              <tr>
                <th className="w-11">Sıra</th>
                <th>Şube</th>
                <th className="r">Ciro</th>
                <th className="r">Fiş</th>
                <th className="r">Sepet ortalaması</th>
                <th className="r">Geçen cumaya göre</th>
              </tr>
            </thead>
            <tbody>
              {subeler.map((s) => (
                <tr key={s.id}>
                  <td className="text-muted">{s.sira}</td>
                  <td className="font-bold">{s.ad}</td>
                  <td className="r font-bold">{tlTam(s.ciro)}</td>
                  <td className="r">{sayi(s.fis)}</td>
                  <td className="r">{tl(s.sepet)}</td>
                  <td className={`r font-semibold ${s.degisim < 0 ? "text-brand-deep" : ""}`}>
                    {degisim(s.degisim)}
                  </td>
                </tr>
              ))}
              <tr className="font-extrabold">
                <td />
                <td>Toplam</td>
                <td className="r">{tlTam(ozet.ciro)}</td>
                <td className="r">{sayi(ozet.fis)}</td>
                <td className="r">{tl(ozet.sepet)}</td>
                <td className="r">{degisim(ozet.degisim.ciro)}</td>
              </tr>
            </tbody>
          </table>
        </TabloKutusu>
      </Kart>
    </>
  );
}
