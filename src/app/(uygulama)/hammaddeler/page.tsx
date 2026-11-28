import { OnayliDugme, Pencere } from "@/components/form";
import { Aciklama, Alan, BosDurum, Hap, Kart, SayfaBasi, Secenek, TabloKutusu } from "@/components/ui";
import { alanaYaz, tarih, tl, yuzde } from "@/lib/bicim";
import { hammaddeAdi, hammaddeEkle, hammaddeFiyat, hammaddeSil } from "@/lib/eylemler";
import { veri } from "@/lib/oturum";

export const metadata = { title: "Hammaddeler" };

function YeniHammadde() {
  return (
    <Pencere
      dugmeYazi="Yeni hammadde"
      dugmeTur="ana"
      baslik="Yeni hammadde"
      aciklama="Satın aldığın her şey bir hammaddedir: un, şeker, tereyağı, yumurta…"
      eylem={hammaddeEkle}
      kaydet="Ekle"
    >
      <Alan etiket="Adı" ad="ad" required maxLength={120} placeholder="Örnek: Antep fıstığı" />
      <Secenek etiket="Nasıl alıyorsun?" ad="birim" defaultValue="kg" ipucu="Fiyatı bu birim için yazacaksın.">
        <option value="kg">Kiloyla (kg)</option>
        <option value="lt">Litreyle (lt)</option>
        <option value="adet">Taneyle (adet)</option>
      </Secenek>
      <Alan
        etiket="Fiyatı"
        ad="fiyat"
        son="TL"
        inputMode="decimal"
        placeholder="Örnek: 1450,50"
        ipucu="1 kg, 1 lt ya da 1 adet için ödediğin tutar. Bilmiyorsan boş bırak, sonra girersin."
      />
    </Pencere>
  );
}

export default async function Hammaddeler() {
  const v = await veri();
  const liste = v.hammaddeler();
  const zamli = liste.filter((h) => h.degisim > 0);
  const fiyatsiz = liste.filter((h) => h.fiyat === null);
  // Sıra: önce zamlananlar (en çok zamdan aza), sonra diğerleri, en sonda fiyatı olmayanlar
  const sirali = [...liste].sort(
    (a, b) =>
      Number(a.fiyat === null) - Number(b.fiyat === null) ||
      b.degisim - a.degisim ||
      a.ad.localeCompare(b.ad, "tr"),
  );

  if (liste.length === 0) {
    return (
      <>
        <SayfaBasi ust="Hammaddeler" baslik="Henüz hammadde yok" />
        <BosDurum baslik="İlk hammaddeni ekle" eylem={<YeniHammadde />}>
          Satın aldığın her şeyi fiyatıyla buraya yaz. Reçetelerde bunları kullanacak, maliyeti buradaki
          fiyatlardan hesaplayacağız.
        </BosDurum>
      </>
    );
  }

  return (
    <>
      <SayfaBasi
        ust={`Hammaddeler · ${liste.length} kalem`}
        baslik={zamli.length > 0 ? `${zamli.length} hammadde zamlandı` : "Zamlanan hammadde yok"}
      >
        <YeniHammadde />
      </SayfaBasi>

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
          <Pencere dugmeYazi="Fiyat gir" dugmeTur="koyu" baslik={`${h.ad} fiyatı`} eylem={hammaddeFiyat}>
            <input type="hidden" name="id" value={h.id} />
            <Alan etiket={`1 ${h.birim} fiyatı`} ad="fiyat" son="TL" required inputMode="decimal" placeholder="Örnek: 380" />
          </Pencere>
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
                <th className="r">Fiyat tarihi</th>
                <th>
                  <span className="sr-only">İşlemler</span>
                </th>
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
                  <td className="r text-ink-2">{tarih(h.fiyatTarihi)}</td>
                  <td>
                    <span className="flex justify-end gap-4 whitespace-nowrap">
                      <Pencere
                        dugmeYazi="Fiyatı değiştir"
                        dugmeTur="yazi"
                        baslik={`${h.ad} fiyatı`}
                        aciklama="Yeni fiyatı yazınca bu hammaddeyi kullanan bütün reçeteler yeniden hesaplanır."
                        eylem={hammaddeFiyat}
                      >
                        <input type="hidden" name="id" value={h.id} />
                        <Alan
                          etiket={`1 ${h.birim} fiyatı`}
                          ad="fiyat"
                          son="TL"
                          required
                          inputMode="decimal"
                          defaultValue={alanaYaz(h.fiyat, true)}
                        />
                      </Pencere>
                      <Pencere dugmeYazi="Adını değiştir" dugmeTur="yazi" baslik="Hammadde adı" eylem={hammaddeAdi}>
                        <input type="hidden" name="id" value={h.id} />
                        <Alan etiket="Adı" ad="ad" required maxLength={120} defaultValue={h.ad} />
                      </Pencere>
                      {h.receteSayisi === 0 && (
                        <OnayliDugme eylem={hammaddeSil} alanlar={{ id: h.id }} soru={`${h.ad} silinsin mi?`}>
                          Sil
                        </OnayliDugme>
                      )}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TabloKutusu>
      </Kart>

      <Aciklama baslik="Fiyatı değiştirince ne olur?">
        O hammaddeyi kullanan bütün reçetelerin maliyeti kendiliğinden yeniden hesaplanır. Zam olduysa
        Pano&apos;da hangi üründe ne kadar kaybettiğini görürsün. Bir reçetede kullanılan hammadde silinemez.
      </Aciklama>
    </>
  );
}
