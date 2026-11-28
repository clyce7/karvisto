import Link from "next/link";
import { notFound } from "next/navigation";
import { OnayliDugme, Pencere } from "@/components/form";
import { Aciklama, Alan, Cubuk, Dugme, Hap, Kutu, SayfaBasi, Secenek } from "@/components/ui";
import { alanaYaz, miktar, tl, tlTam, yuzde, yuzTlde } from "@/lib/bicim";
import {
  bilesenEkle,
  bilesenMiktar,
  bilesenSil,
  receteGuncelle,
  receteSil,
  sabitTutar,
  satisFiyati,
} from "@/lib/eylemler";
import type { Bilesen } from "@/lib/hesap";
import { oturum, veri } from "@/lib/oturum";
import { ReceteAlanlari } from "../ReceteAlanlari";

export const metadata = { title: "Reçete" };

function altYazi(b: Bilesen) {
  if (b.tur === "iscilik") return "Bir parti için ödediğin işçilik";
  if (b.tur === "gider") return "Elektrik, doğal gaz, kira payı";
  if (b.eksik) return `${miktar(b.miktar ?? 0)} ${b.birim} · fiyatı girilmemiş`;
  return `${miktar(b.miktar ?? 0)} ${b.birim} · ${tl(b.birimFiyat)}/${b.birim}`;
}

export default async function ReceteSayfasi({ params }: PageProps<"/receteler/[id]">) {
  const { id } = await params;
  const { firma } = await oturum();
  const v = await veri();
  const bulunan = v.recete(id);
  if (!bulunan) notFound();
  const { recete: r, maliyet: m, durum, onerilenParti, onerilenBirim, zamlar, eksikler, ara, satisVar, kullananlar } =
    bulunan;

  const satirlar = [...m.satirlar].sort((a, b) => b.tutar - a.tutar);
  const iscilik = r.bilesenler.find((b) => b.tur === "iscilik");
  const gider = r.bilesenler.find((b) => b.tur === "gider");
  const satis = v.satislar().find((s) => s.receteId === id) ?? null;
  const hammaddeler = v.hammaddeler();
  // İçine eklenebilecek ara ürünler: kendisi ve kendisini içerenler hariç (döngü olmasın)
  const araSecenekleri = v
    .receteler()
    .filter((x) => x.ara && x.recete.id !== id && !kullananlar.some((k) => k.recete.id === x.recete.id));
  const Parti = r.partiAdi.charAt(0).toLocaleUpperCase("tr") + r.partiAdi.slice(1);
  const partiYazi = `1 ${r.partiAdi} · ${miktar(r.verim)} ${r.birim}${r.dilim ? ` · ${r.dilim} dilim` : ""}`;

  return (
    <>
      <SayfaBasi
        ust={
          <>
            <Link href={ara ? "/receteler?sekme=ara" : "/receteler"} className="text-brand-ink">
              Reçeteler
            </Link>{" "}
            / {ara ? "Ara ürünler" : r.kategori}
          </>
        }
        baslik={r.ad}
      >
        <Pencere dugmeYazi="Bilgileri düzenle" baslik="Reçete bilgileri" eylem={receteGuncelle}>
          <input type="hidden" name="id" value={r.id} />
          <ReceteAlanlari r={r} ara={ara} />
        </Pencere>
        <Pencere
          dugmeYazi="İçine bir şey ekle"
          dugmeTur="ana"
          baslik="İçine ne giriyor?"
          aciklama={`1 ${r.partiAdi} (${miktar(r.verim)} ${r.birim}) için ne kadar kullandığını yaz.`}
          eylem={bilesenEkle}
          kaydet="Ekle"
        >
          <input type="hidden" name="recete" value={r.id} />
          <Secenek
            etiket="Ne ekliyorsun?"
            ad="secim"
            required
            defaultValue=""
            ipucu={
              <>
                Listede yoksa önce{" "}
                <Link href="/hammaddeler" className="font-bold text-brand-ink">
                  Hammaddeler
                </Link>{" "}
                ekranından ekle.
              </>
            }
          >
            <option value="" disabled>
              Seç
            </option>
            <optgroup label="Hammaddeler">
              {hammaddeler.map((h) => (
                <option key={h.id} value={`h:${h.id}`}>
                  {h.ad} ({h.birim})
                </option>
              ))}
            </optgroup>
            {araSecenekleri.length > 0 && (
              <optgroup label="Ara ürünler">
                {araSecenekleri.map((a) => (
                  <option key={a.recete.id} value={`a:${a.recete.id}`}>
                    {a.recete.ad} ({a.recete.birim})
                  </option>
                ))}
              </optgroup>
            )}
          </Secenek>
          <Alan
            etiket="Ne kadar?"
            ad="miktar"
            required
            inputMode="decimal"
            placeholder="Örnek: 0,85"
            ipucu="Seçtiğin şeyin birimiyle: kg, lt ya da adet. Gram için virgül kullan: 850 gram = 0,85"
          />
        </Pencere>
      </SayfaBasi>

      <div className="-mt-2.5 flex flex-wrap gap-2">
        <Hap ton="soft">{partiYazi}</Hap>
        {ara && <Hap ton="sky">Ara ürün</Hap>}
        {r.alerjenler.length > 0 && <Hap ton="soft">{r.alerjenler.join(" · ")}</Hap>}
      </div>

      {eksikler.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[22px] bg-sun px-[26px] py-5 text-[#3d2d00]">
          <div className="min-w-0 flex-[1_1_420px]">
            <div className="text-base font-bold">Maliyet eksik hesaplanıyor</div>
            <div className="mt-1 text-[15px]">Fiyatı girilmemiş: {eksikler.join(", ")}.</div>
          </div>
          <Dugme tur="koyu" href="/hammaddeler">
            Fiyatları gir
          </Dugme>
        </div>
      )}

      <div className="flex flex-wrap items-start gap-[18px]">
        <div className="flex min-w-0 flex-[1.6_1_520px] flex-col gap-[18px]">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3.5">
            <Kutu kucuk ton="peach" etiket={`${Parti} maliyeti`} deger={tl(m.parti)} />
            <Kutu kucuk ton="sky" etiket={`1 ${r.birim} maliyeti`} deger={tl(m.birim)} />
            {m.dilim !== null && <Kutu kucuk ton="sun" etiket="Dilim maliyeti" deger={tl(m.dilim)} />}
          </div>

          <section className="rounded-[22px] border border-line p-6">
            <h2 className="font-display text-xl font-bold">İçine ne giriyor</h2>
            {satirlar.length === 0 ? (
              <p className="mt-3 text-base leading-normal text-ink-2">
                Henüz bir şey eklemedin. Yukarıdaki &ldquo;İçine bir şey ekle&rdquo; düğmesiyle başla.
              </p>
            ) : (
              <ul className="mt-2 flex flex-col">
                {satirlar.map(({ bilesen: b, tutar, pay }) => {
                  const zam = zamlar.find((z) => z.id === b.hammaddeId);
                  const sabit = b.tur === "iscilik" || b.tur === "gider";
                  return (
                    <li
                      key={b.id}
                      className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-b border-row py-3.5 last:border-b-0"
                    >
                      <div className="min-w-0 flex-[1_1_200px]">
                        <div className="flex flex-wrap items-center gap-2 text-base font-bold">
                          {b.tur === "ara" && b.araReceteId ? (
                            <Link href={`/receteler/${b.araReceteId}`} className="text-ink">
                              {b.ad}
                            </Link>
                          ) : (
                            b.ad
                          )}
                          {zam && <Hap ton="peach">{yuzde(zam.degisim)} zamlandı</Hap>}
                          {b.tur === "ara" && <Hap ton="sky">ara ürün</Hap>}
                          {b.eksik && <Hap ton="sun">fiyat yok</Hap>}
                        </div>
                        <div className="text-sm text-muted">{altYazi(b)}</div>
                        {pay >= 0.05 && (
                          <div className="mt-2">
                            <Cubuk oran={pay} renk={sabit ? "bg-ink" : "bg-brand"} />
                          </div>
                        )}
                        <div className="mt-2 flex gap-4">
                          {sabit ? (
                            <Pencere
                              dugmeYazi="Tutarı değiştir"
                              dugmeTur="yazi"
                              baslik={b.ad}
                              aciklama={`1 ${r.partiAdi} için. Boş bırakır ya da 0 yazarsan satır kalkar.`}
                              eylem={sabitTutar}
                            >
                              <input type="hidden" name="recete" value={r.id} />
                              <input type="hidden" name="tur" value={b.tur} />
                              <Alan etiket="Tutar" ad="tutar" son="TL" inputMode="decimal" defaultValue={alanaYaz(b.birimFiyat, true)} />
                            </Pencere>
                          ) : (
                            <>
                              <Pencere
                                dugmeYazi="Miktarı değiştir"
                                dugmeTur="yazi"
                                baslik={b.ad}
                                aciklama={`1 ${r.partiAdi} için ne kadar kullanıyorsun?`}
                                eylem={bilesenMiktar}
                              >
                                <input type="hidden" name="id" value={b.id} />
                                <Alan etiket="Miktar" ad="miktar" son={b.birim} required inputMode="decimal" defaultValue={alanaYaz(b.miktar)} />
                              </Pencere>
                              <OnayliDugme eylem={bilesenSil} alanlar={{ id: b.id! }} soru={`${b.ad} reçeteden çıkarılsın mı?`}>
                                Çıkar
                              </OnayliDugme>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[17px] font-bold whitespace-nowrap">{tl(tutar)}</div>
                        <div className="text-sm text-muted">maliyetin {yuzde(pay * 100)}</div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {(!iscilik || !gider) && (
            <div className="mt-4 flex flex-wrap gap-2.5 border-t border-row pt-4">
              {!iscilik && (
                <Pencere
                  dugmeYazi="İşçilik ekle"
                  baslik="İşçilik"
                  aciklama={`1 ${r.partiAdi} için ödediğin işçilik. Örnek: usta 2 saatte yapıyorsa 2 saatlik ücreti.`}
                  eylem={sabitTutar}
                  kaydet="Ekle"
                >
                  <input type="hidden" name="recete" value={r.id} />
                  <input type="hidden" name="tur" value="iscilik" />
                  <Alan etiket="Tutar" ad="tutar" son="TL" required inputMode="decimal" placeholder="Örnek: 182,40" />
                </Pencere>
              )}
              {!gider && (
                <Pencere
                  dugmeYazi="Fabrika gideri ekle"
                  baslik="Fabrika giderleri"
                  aciklama={`1 ${r.partiAdi} başına düşen elektrik, doğal gaz, kira payı.`}
                  eylem={sabitTutar}
                  kaydet="Ekle"
                >
                  <input type="hidden" name="recete" value={r.id} />
                  <input type="hidden" name="tur" value="gider" />
                  <Alan etiket="Tutar" ad="tutar" son="TL" required inputMode="decimal" placeholder="Örnek: 35" />
                </Pencere>
              )}
            </div>
            )}
          </section>

          <div>
            <OnayliDugme
              eylem={receteSil}
              alanlar={{ id: r.id }}
              soru={`${r.ad} reçetesi tamamen silinsin mi? Bu geri alınamaz.`}
            >
              Bu reçeteyi sil
            </OnayliDugme>
          </div>
        </div>

        <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-[18px]">
          {ara ? (
            <Aciklama baslik="Bu bir ara ürün" ton="sky">
              Satılmaz, başka reçetelerin içine girer.{" "}
              {kullananlar.length > 0
                ? `Şu reçetelerde kullanılıyor: ${kullananlar.map((k) => k.recete.ad).join(", ")}.`
                : "Henüz hiçbir reçetede kullanılmıyor."}
            </Aciklama>
          ) : !satisVar ? (
            <div className="rounded-[22px] bg-ink p-[26px] text-white">
              <div className="font-display text-[26px] leading-[1.1] font-extrabold">Satış fiyatını yaz, kârını gör</div>
              <p className="mt-2.5 text-[15px] leading-normal text-[#e7ddd6]">
                {satirlar.length > 0 && eksikler.length === 0
                  ? `Hedefini tutturmak için 1 ${r.birim} en az ${tl(onerilenBirim)} olmalı.`
                  : "Önce içeriğini tamamla; sonra sana bir fiyat önerelim."}
              </p>
              <div className="mt-4">
                <Pencere dugmeYazi="Satış fiyatı gir" dugmeTur="acik" baslik="Satış fiyatı" eylem={satisFiyati}>
                  <input type="hidden" name="id" value={r.id} />
                  <Alan etiket={`1 ${r.birim} satış fiyatı`} ad="satis" son="TL" required inputMode="decimal" />
                </Pencere>
              </div>
            </div>
          ) : (
            <div className="rounded-[22px] bg-ink p-[26px] text-white">
              <div className="text-[15px] font-semibold text-[#e7ddd6]">Her 100 TL&apos;lik satışın</div>
              <div className="mt-1.5 font-display text-[40px] leading-[1.05] font-extrabold">
                {yuzTlde(m.oran)}&apos;si maliyet
              </div>
              <p className="mt-2.5 text-[15px] leading-normal text-[#e7ddd6]">
                {durum === "hedefte" ? (
                  <>
                    Hedefin {yuzTlde(firma.hedefOran)}. Bu ürün hedefte; şu an 1 {r.birim} {tl(r.satisFiyati)}.
                  </>
                ) : (
                  <>
                    Hedefin {yuzTlde(firma.hedefOran)}. {Parti} şu an {tlTam(m.partiSatis)}.{" "}
                    <strong className="text-white">{tlTam(onerilenParti)}</strong> yaparsan hedefi tutturursun (1{" "}
                    {r.birim} = {tl(onerilenBirim)}).
                  </>
                )}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {durum !== "hedefte" && durum !== "fiyat-eksik" && (
                  <OnayliDugme
                    tur="acik"
                    eylem={satisFiyati}
                    alanlar={{ id: r.id, satis: alanaYaz(Math.round(onerilenBirim), true) }}
                    soru={`Satış fiyatı 1 ${r.birim} için ${tl(Math.round(onerilenBirim))} olsun mu?`}
                  >
                    Fiyatı {tl(Math.round(onerilenBirim))} yap
                  </OnayliDugme>
                )}
                <Pencere dugmeYazi="Kendim yazayım" dugmeTur="yazi" dugmeSinif="!text-white self-center" baslik="Satış fiyatı" eylem={satisFiyati}>
                  <input type="hidden" name="id" value={r.id} />
                  <Alan
                    etiket={`1 ${r.birim} satış fiyatı`}
                    ad="satis"
                    son="TL"
                    required
                    inputMode="decimal"
                    defaultValue={alanaYaz(r.satisFiyati, true)}
                  />
                </Pencere>
              </div>
            </div>
          )}

          {firma.ornek && satis && (
            <div className={`rounded-[22px] p-6 ${satis.ciro >= satis.maliyet ? "bg-mint" : "bg-peach"}`}>
              <div className="text-[15px] font-semibold text-mint-ink">Dün bu üründen</div>
              <div className="mt-1.5 font-display text-[32px] font-extrabold">
                {satis.ciro >= satis.maliyet
                  ? `${tlTam(satis.ciro - satis.maliyet)} kazandın`
                  : `${tlTam(satis.maliyet - satis.ciro)} kaybettin`}
              </div>
              <p className="mt-1.5 text-[15px] leading-normal text-mint-ink">
                {miktar(satis.miktar)} {satis.birim} satıldı, ciro {tlTam(satis.ciro)}.
              </p>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
