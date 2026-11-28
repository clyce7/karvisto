import { Kart, KartBasligi, SayfaBasi, Secim, TabloKutusu } from "@/components/ui";
import { degisim, miktar, sayi, tlTam, yuzde } from "@/lib/bicim";
import { SatisYok } from "@/components/SatisYok";
import { oturum, veri } from "@/lib/oturum";
import { gun } from "@/lib/veri";

export const metadata = { title: "Satışlar" };

const kategoriRengi = ["bg-brand", "bg-c-blue", "bg-c-amber", "bg-ink", "bg-c-green"];
const saat = (n: number) => `${String(n).padStart(2, "0")}.00`;

export default async function Satislar() {
  const { firma } = await oturum();
  if (!firma.ornek) return <SatisYok ekran="Satışlar" />;
  const v = await veri();
  const ozet = v.gunOzeti();
  const saatler = v.saatlik();
  const zirve = saatler.find((s) => s.zirve)!;
  const sakin = saatler.reduce((a, b) => (b.fis < a.fis ? b : a));
  const kategoriler = v.kategoriPaylari();
  const urunler = v.satislar()
    .filter((u) => u.receteId)
    .sort((a, b) => b.ciro - a.ciro);
  const diger = v.satislar().filter((u) => !u.receteId);

  return (
    <>
      <SayfaBasi ust={`Satışlar · ${gun.etiket}`} baslik={`Dün ${sayi(ozet.fis)} fiş kesildi`}>
        <Secim secenekler={["Dün", "Bu hafta", "Bu ay", "Tarih seç"]} secili="Dün" />
      </SayfaBasi>

      <div className="flex flex-wrap gap-[18px]">
        <Kart className="min-w-0 flex-[1.4_1_460px]">
          <KartBasligi>Gün içinde ne zaman satıyorsun</KartBasligi>
          <p className="mt-1.5 text-[15px] text-ink-2">
            En yoğun saat {saat(zirve.saat)}: {sayi(zirve.fis)} fiş. En sakin saat {saat(sakin.saat)}:{" "}
            {sayi(sakin.fis)} fiş.
          </p>
          <div
            role="img"
            aria-label={`${saat(saatler[0].saat)} ile ${saat(saatler.at(-1)!.saat)} arası saatlik fiş sayısı; en yoğun ${saat(zirve.saat)}`}
            className="mt-5 flex h-[170px] items-end gap-1 sm:gap-2"
          >
            {saatler.map((s) => (
              <div
                key={s.saat}
                title={`${saat(s.saat)} · ${sayi(s.fis)} fiş`}
                className={`flex-1 rounded-md ${s.zirve ? "bg-brand" : "bg-bar"}`}
                style={{ height: `${s.oran * 100}%` }}
              />
            ))}
          </div>
          <div className="mt-2 flex gap-1 text-center text-[13px] text-muted sm:gap-2" aria-hidden="true">
            {saatler.map((s, i) => (
              <span key={s.saat} className="flex-1">
                {i % 2 === 0 || s.zirve ? String(s.saat).padStart(2, "0") : ""}
              </span>
            ))}
          </div>
        </Kart>

        <Kart className="min-w-0 flex-[1_1_340px]">
          <KartBasligi>Ciro nereden geldi</KartBasligi>
          <p className="mt-1.5 text-[15px] text-ink-2">
            En çok ciro {kategoriler[0].ad.toLocaleLowerCase("tr")} kategorisinden: {yuzde(kategoriler[0].pay * 100)}.
          </p>
          <div
            role="img"
            aria-label={kategoriler.map((k) => `${k.ad} ${yuzde(k.pay * 100)}`).join(", ")}
            className="mt-5 flex h-[22px] gap-0.5 overflow-hidden rounded-full"
          >
            {kategoriler.map((k, i) => (
              <div key={k.ad} className={kategoriRengi[i % 5]} style={{ width: `${k.pay * 100}%` }} />
            ))}
          </div>
          <ul className="mt-[18px] flex flex-col gap-3 text-[15px]">
            {kategoriler.map((k, i) => (
              <li key={k.ad} className="flex items-center gap-2.5">
                <span className={`size-3 shrink-0 rounded-full ${kategoriRengi[i % 5]}`} />
                <span className="grow font-semibold">{k.ad}</span>
                <span className="font-bold whitespace-nowrap">{tlTam(k.ciro)}</span>
                <span className="w-[52px] text-right text-muted">{yuzde(k.pay * 100)}</span>
              </li>
            ))}
          </ul>
        </Kart>
      </div>

      <Kart className="px-3 pb-2.5">
        <div className="px-3 pb-2.5">
          <KartBasligi>Ürün ürün satış</KartBasligi>
        </div>
        <TabloKutusu
          alt={
            diger.length > 0
              ? `Reçetesi eşleşmemiş diğer ürünlerin cirosu: ${tlTam(diger.reduce((t, u) => t + u.ciro, 0))}`
              : undefined
          }
        >
          <table className="tablo">
            <thead>
              <tr>
                <th>Ürün</th>
                <th>Kategori</th>
                <th className="r">Satılan</th>
                <th className="r">Fiş</th>
                <th className="r">Ciro</th>
                <th className="r">Geçen cumaya göre</th>
              </tr>
            </thead>
            <tbody>
              {urunler.map((u) => (
                <tr key={u.ad}>
                  <td className="font-bold">{u.ad}</td>
                  <td className="text-ink-2">{u.kategori}</td>
                  <td className="r">
                    {miktar(u.miktar)} {u.birim}
                  </td>
                  <td className="r">{sayi(u.fis)}</td>
                  <td className="r font-bold">{tlTam(u.ciro)}</td>
                  <td className={`r font-semibold ${u.degisim < 0 ? "text-brand-deep" : ""}`}>
                    {degisim(u.degisim)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TabloKutusu>
      </Kart>
    </>
  );
}
