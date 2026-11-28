import Link from "next/link";
import { Cubuk, Dugme, Kart, KartBasligi, Kutu, SayfaBasi, Secim } from "@/components/ui";
import { degisim, miktar, sayi, tl, tlTam, yuzde, yuzTlde } from "@/lib/bicim";
import { oturum, veri } from "@/lib/oturum";
import { gun } from "@/lib/veri";
import { PanoBaslangic } from "./PanoBaslangic";

export const metadata = { title: "Pano" };

const fazla = (n: number) =>
  n >= 0 ? `Geçen cumadan ${yuzde(n)} fazla` : `Geçen cumadan ${yuzde(-n)} az`;

export default async function Pano() {
  const { firma } = await oturum();
  const v = await veri();
  if (!firma.ornek) return <PanoBaslangic v={v} firmaAdi={firma.ad} />;
  const ozet = v.gunOzeti();
  const subeler = v.subeler();
  const ilkBes = subeler.slice(0, 5);
  const urunler = v.enKazandiranlar(5);
  const zam = v.zamUyarisi();

  return (
    <>
      <SayfaBasi
        ust={`${gun.etiket} · veriler bu sabah ${gun.alindi}'da alındı`}
        baslik={`Dün ${tlTam(ozet.ciro)} sattın`}
      >
        <Secim secenekler={["Dün", "Bu hafta", "Bu ay"]} secili="Dün" />
      </SayfaBasi>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-[18px]">
        <Kutu ton="peach" etiket="Ciro" deger={tlTam(ozet.ciro)} alt={fazla(ozet.degisim.ciro)} />
        <Kutu ton="sky" etiket="Fiş sayısı" deger={sayi(ozet.fis)} alt={fazla(ozet.degisim.fis)} />
        <Kutu ton="sun" etiket="Sepet ortalaması" deger={tl(ozet.sepet)} alt={fazla(ozet.degisim.sepet)} />
        <Kutu
          ton="mint"
          etiket="Brüt kâr"
          deger={tlTam(ozet.kar)}
          alt={`Her 100 TL'nin ${yuzTlde(ozet.karOrani)}'si kâr`}
        />
      </div>

      {zam && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3.5 rounded-[22px] bg-ink px-[26px] py-5">
          <div className="min-w-0 flex-[1_1_420px]">
            <div className="font-display text-xl font-bold text-white">
              {zam.hammadde} {yuzde(zam.yuzde)} zamlandı
            </div>
            <div className="mt-1 text-[15px] text-[#e7ddd6]">
              {zam.recete.recete.ad}: {zam.recete.recete.partiAdi} başı {tl(zam.partiKaybi)} kaybediyorsun.
            </div>
          </div>
          <Dugme tur="acik" href={`/receteler/${zam.recete.recete.id}`}>
            Fiyatı gözden geçir
          </Dugme>
        </div>
      )}

      <div className="flex flex-wrap gap-[18px]">
        <Kart className="min-w-0 flex-[1_1_360px]">
          <KartBasligi
            sag={
              <Link href="/subeler" className="text-sm font-bold text-brand-ink">
                Hepsini gör
              </Link>
            }
          >
            Şubelerin
          </KartBasligi>
          <ol className="mt-[18px] flex flex-col gap-3.5">
            {ilkBes.map((s) => (
              <li key={s.id}>
                <div className="flex justify-between gap-3 text-[15px]">
                  <span className="font-semibold">
                    {s.sira} · {s.ad}
                    {s.degisim < 0 && (
                      <span className="text-brand-deep"> · {degisim(s.degisim)}</span>
                    )}
                  </span>
                  <span className="font-bold whitespace-nowrap">{tlTam(s.ciro)}</span>
                </div>
                <div className="mt-1.5">
                  <Cubuk
                    kalin
                    oran={s.ciro / ilkBes[0].ciro}
                    renk={s.degisim < 0 ? "bg-ink" : "bg-brand"}
                  />
                </div>
              </li>
            ))}
          </ol>
        </Kart>

        <Kart className="min-w-0 flex-[1.3_1_440px]">
          <KartBasligi
            sag={
              <Link href="/satislar" className="text-sm font-bold text-brand-ink">
                Tüm ürünler
              </Link>
            }
          >
            En çok kazandıranlar
          </KartBasligi>
          <ol className="mt-2.5 flex flex-col">
            {urunler.map((u, i) => (
              <li
                key={u.ad}
                className="flex items-center gap-3.5 border-b border-row py-[13px] last:border-b-0"
              >
                <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-soft text-sm font-bold">
                  {i + 1}
                </span>
                <span className="min-w-0 grow">
                  <Link
                    href={`/receteler/${u.receteId}`}
                    className="block text-base font-bold text-ink no-underline hover:underline"
                  >
                    {u.ad}
                  </Link>
                  <span className="block text-sm text-muted">
                    {miktar(u.miktar)} {u.birim} satıldı · ciro {tlTam(u.ciro)}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-base font-bold whitespace-nowrap">{tlTam(u.kar)} kâr</span>
                  <span className="block text-sm whitespace-nowrap text-muted">100 TL&apos;de {yuzTlde(u.oran)} kalıyor</span>
                </span>
              </li>
            ))}
          </ol>
        </Kart>
      </div>
    </>
  );
}
