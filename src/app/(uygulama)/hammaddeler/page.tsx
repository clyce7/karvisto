import { Aciklama, Hap, Kart, SayfaBasi, TabloKutusu } from "@/components/ui";
import { tl, yuzde } from "@/lib/bicim";
import { hammaddeleriGetir } from "@/lib/veri";

export const metadata = { title: "Hammaddeler" };

export default function Hammaddeler() {
  const liste = hammaddeleriGetir();
  const zamli = liste.filter((h) => h.degisim > 0);
  const fiyatsiz = liste.filter((h) => h.fiyat === null);
  // Sıra: önce zamlananlar (en çok zamdan aza), sonra diğerleri, en sonda fiyatı olmayanlar
  const sirali = [...liste].sort(
    (a, b) => Number(a.fiyat === null) - Number(b.fiyat === null) || b.degisim - a.degisim,
  );

  return (
    <>
      <SayfaBasi
        ust={`Hammaddeler · ${liste.length} kalem`}
        baslik={
          zamli.length > 0 ? `Bu ay ${zamli.length} hammadde zamlandı` : "Bu ay zamlanan hammadde yok"
        }
      />

      {fiyatsiz.map((h) => (
        <div
          key={h.id}
          className="flex flex-wrap items-center gap-x-5 gap-y-3.5 rounded-[22px] bg-sun px-[26px] py-5 text-[#3d2d00]"
        >
          <div className="min-w-0 flex-[1_1_420px]">
            <div className="text-base font-bold">{h.ad} için fiyat girilmemiş</div>
            <div className="mt-1 text-[15px]">
              {h.receteSayisi > 0
                ? `Bu yüzden ${h.receteSayisi} reçetenin maliyeti eksik hesaplanıyor.`
                : "Henüz hiçbir reçetede kullanılmıyor; kullanmadan önce fiyatını gir."}
            </div>
          </div>
        </div>
      ))}

      <Kart className="px-3 pt-3.5 pb-2.5">
        <TabloKutusu>
          <table className="tablo">
            <thead>
              <tr>
                <th>Hammadde</th>
                <th className="r">Fiyat</th>
                <th>Son değişim</th>
                <th className="r">Kullanıldığı reçete</th>
                <th className="r">Güncellendi</th>
              </tr>
            </thead>
            <tbody>
              {sirali.map((h) => (
                <tr key={h.id}>
                  <td className="font-bold">{h.ad}</td>
                  <td className="r font-bold">{h.fiyat === null ? "—" : `${tl(h.fiyat)}/${h.birim}`}</td>
                  <td>
                    {h.fiyat === null ? (
                      <Hap ton="sun">Fiyat yok</Hap>
                    ) : h.degisim > 0 ? (
                      <>
                        <Hap ton="peach">{yuzde(h.degisim)} zam</Hap>{" "}
                        <span className="text-sm whitespace-nowrap text-muted">önce {tl(h.oncekiFiyat!)}</span>
                      </>
                    ) : h.degisim < 0 ? (
                      <>
                        <Hap ton="mint">{yuzde(-h.degisim)} ucuzladı</Hap>{" "}
                        <span className="text-sm whitespace-nowrap text-muted">önce {tl(h.oncekiFiyat!)}</span>
                      </>
                    ) : (
                      <span className="text-muted">Değişmedi</span>
                    )}
                  </td>
                  <td className="r">{h.receteSayisi}</td>
                  <td className="r text-ink-2">{h.guncellendi ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TabloKutusu>
      </Kart>

      <Aciklama baslik="Fiyatı değiştirince ne olur?">
        O hammaddeyi kullanan bütün reçetelerin maliyeti kendiliğinden yeniden hesaplanır. Zam olduysa
        Pano&apos;da hangi üründe ne kadar kaybettiğini görürsün.
      </Aciklama>
    </>
  );
}
