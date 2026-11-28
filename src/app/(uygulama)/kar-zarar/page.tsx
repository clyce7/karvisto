import { Aciklama, Dugme, Hap, Kart, KartBasligi, SayfaBasi, TabloKutusu } from "@/components/ui";
import { miktar, tl, tlTam, yuzTlde } from "@/lib/bicim";
import { SatisYok } from "@/components/SatisYok";
import { oturum, veri } from "@/lib/oturum";

export const metadata = { title: "Kâr-Zarar" };

const renk: Record<string, string> = {
  hammadde: "bg-brand",
  iscilik: "bg-c-blue",
  fabrika: "bg-c-amber",
  sube: "bg-ink",
  kar: "bg-c-green",
};

export default async function KarZarar() {
  const { firma } = await oturum();
  if (!firma.ornek) return <SatisYok ekran="Kâr-Zarar" />;
  const a = (await veri()).ayOzeti();
  const dilimler = [
    ...a.kalemler,
    { id: "kar", ad: "Kâr", tutar: a.kar, pay: a.karOrani, not: null as string | null },
  ];
  const ortalama = a.karOrani;

  return (
    <>
      <SayfaBasi
        ust={`Kâr-Zarar · ${a.etiket}`}
        baslik={
          a.kar >= 0 ? `Bu ay ${tlTam(a.kar)} kâr ettin` : `Bu ay ${tlTam(-a.kar)} zarar ettin`
        }
      />

      <Kart className="p-[26px]">
        <KartBasligi>Kasaya giren her 100 TL nereye gitti</KartBasligi>
        <p className="mt-1.5 text-[15px] text-ink-2">
          Toplam ciro {tlTam(a.ciro)}. 100 TL&apos;nin {yuzTlde(a.karOrani)}&apos;si sana kaldı.
        </p>
        <div
          role="img"
          aria-label={`100 TL'nin dağılımı: ${dilimler.map((d) => `${d.ad} ${yuzTlde(d.pay)}`).join(", ")}`}
          className="mt-[22px] flex h-[34px] gap-[3px] overflow-hidden rounded-full"
        >
          {dilimler.map((d) => (
            <div key={d.id} className={renk[d.id]} style={{ width: `${d.pay * 100}%` }} />
          ))}
        </div>
        <dl className="mt-[22px] grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-[18px]">
          {dilimler.map((d) => (
            <div key={d.id}>
              <dt className="flex items-center gap-2 text-sm font-semibold text-ink-2">
                <span className={`size-3 rounded-full ${renk[d.id]}`} />
                {d.ad}
              </dt>
              <dd className="mt-1 font-display text-[26px] font-extrabold">{yuzTlde(d.pay)}</dd>
              <dd className="text-sm text-muted">
                {tlTam(d.tutar)}
                {d.not && ` · ${d.not}`}
              </dd>
            </div>
          ))}
        </dl>
      </Kart>

      <div className="flex flex-wrap items-start gap-[18px]">
        <Kart className="min-w-0 flex-[1.5_1_480px] px-3 pb-2.5">
          <div className="px-3 pb-2.5">
            <KartBasligi>Hangi şube ne kazandırdı</KartBasligi>
          </div>
          <TabloKutusu>
            <table className="tablo">
              <thead>
                <tr>
                  <th>Şube</th>
                  <th className="r">Ciro</th>
                  <th className="r">Kâr</th>
                  <th className="r">100 TL&apos;de kalan</th>
                </tr>
              </thead>
              <tbody>
                {a.subeler.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <span className="font-bold">{s.ad}</span>{" "}
                      {s.oran < ortalama / 2 && <Hap ton="peach">düşük</Hap>}
                    </td>
                    <td className="r">{tlTam(s.ciro)}</td>
                    <td className="r font-bold">{tlTam(s.kar)}</td>
                    <td className="r">{yuzTlde(s.oran)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TabloKutusu>
        </Kart>

        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-[18px]">
          {a.zararlilar.map((z) => (
            <div key={z.recete.id} className="rounded-[22px] bg-peach p-6">
              <div className="text-[15px] font-semibold text-peach-ink">Zararına satılan ürün</div>
              <div className="mt-1.5 font-display text-[26px] font-extrabold">{z.recete.ad}</div>
              <p className="mt-1.5 text-[15px] leading-normal text-[#3d2114]">
                {z.recete.birim === "kg" ? "Kilosu" : "Tanesi"} {tl(z.maliyet.birim)}&apos;ye mal oluyor,{" "}
                {tl(z.recete.satisFiyati)}&apos;ye satılıyor.
                {z.satilan > 0 &&
                  ` Bu ay ${miktar(z.satilan)} ${z.recete.birim} satıldı: ${tlTam(z.zarar)} zarar.`}
              </p>
              <Dugme tur="koyu" href={`/receteler/${z.recete.id}`} className="mt-3.5">
                Reçeteyi aç
              </Dugme>
            </div>
          ))}
          <Aciklama baslik="Bu rakamlar nereden geliyor?">
            Ciro kasadan, hammadde ve işçilik reçetelerden, giderler Ayarlar&apos;da girdiğin tutarlardan
            hesaplanır.
          </Aciklama>
        </div>
      </div>
    </>
  );
}
