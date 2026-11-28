import Link from "next/link";
import { notFound } from "next/navigation";
import { Cubuk, Hap, Kutu, SayfaBasi } from "@/components/ui";
import { miktar, tl, tlTam, yuzde, yuzTlde } from "@/lib/bicim";
import type { Bilesen } from "@/lib/hesap";
import { firma, receteGetir, receteleriGetir } from "@/lib/veri";

export function generateStaticParams() {
  return receteleriGetir().map((r) => ({ id: r.recete.id }));
}

export async function generateMetadata({ params }: PageProps<"/receteler/[id]">) {
  const { id } = await params;
  return { title: receteGetir(id)?.recete.ad ?? "Reçete" };
}

function altYazi(b: Bilesen) {
  if (b.tur === "iscilik") return "Ürün başına işçilik payı";
  if (b.tur === "gider") return "Elektrik, doğal gaz, kira payı";
  return `${miktar(b.miktar ?? 0)} ${b.birim} · ${tl(b.birimFiyat)}/${b.birim}`;
}

export default async function ReceteSayfasi({ params }: PageProps<"/receteler/[id]">) {
  const { id } = await params;
  const veri = receteGetir(id);
  if (!veri) notFound();
  const { recete: r, maliyet: m, durum, onerilenParti, onerilenBirim, zamlar, satis } = veri;

  const satirlar = [...m.satirlar].sort((a, b) => b.tutar - a.tutar);
  const partiYazi =
    r.birim === "kg"
      ? `1 ${r.partiAdi} · ${miktar(r.verim)} kg${r.dilim ? ` · ${r.dilim} dilim` : ""}`
      : `1 ${r.partiAdi} · ${miktar(r.verim)} adet`;

  return (
    <>
      <SayfaBasi
        ust={
          <>
            <Link href="/receteler" className="text-brand-ink">
              Reçeteler
            </Link>{" "}
            / {r.kategori}
          </>
        }
        baslik={r.ad}
      />
      <div className="-mt-2.5 flex flex-wrap gap-2">
        <Hap ton="soft">{partiYazi}</Hap>
        <Hap ton="soft">{r.alerjenler.join(" · ")}</Hap>
      </div>

      <div className="flex flex-wrap items-start gap-[18px]">
        <div className="flex min-w-0 flex-[1.6_1_520px] flex-col gap-[18px]">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3.5">
            <Kutu
              kucuk
              ton="peach"
              etiket={`${r.partiAdi === "tepsi" ? "Tepsi" : "Parti"} maliyeti`}
              deger={tl(m.parti)}
            />
            <Kutu kucuk ton="sky" etiket={`${r.birim === "kg" ? "Kg" : "Adet"} maliyeti`} deger={tl(m.birim)} />
            {m.dilim !== null && <Kutu kucuk ton="sun" etiket="Dilim maliyeti" deger={tl(m.dilim)} />}
          </div>

          <section className="rounded-[22px] border border-line p-6">
            <h2 className="font-display text-xl font-bold">İçine ne giriyor</h2>
            <ul className="mt-2 flex flex-col">
              {satirlar.map(({ bilesen: b, tutar, pay }) => {
                const zam = zamlar.find((z) => z.id === b.hammaddeId);
                return (
                  <li
                    key={b.ad}
                    className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-b border-row py-3.5 last:border-b-0"
                  >
                    <div className="min-w-0 flex-[1_1_200px]">
                      <div className="flex flex-wrap items-center gap-2 text-base font-bold">
                        {b.ad}
                        {zam && <Hap ton="peach">{yuzde(zam.degisim)} zamlandı</Hap>}
                        {b.tur === "ara" && <Hap ton="sky">ara reçete</Hap>}
                      </div>
                      <div className="text-sm text-muted">{altYazi(b)}</div>
                      {pay >= 0.05 && (
                        <div className="mt-2">
                          <Cubuk oran={pay} renk={b.tur === "iscilik" || b.tur === "gider" ? "bg-ink" : "bg-brand"} />
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-[17px] font-bold whitespace-nowrap">{tl(tutar)}</div>
                      <div className="text-sm text-muted">maliyetin {yuzde(pay * 100)}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-[18px]">
          <div className="rounded-[22px] bg-ink p-[26px] text-white">
            <div className="text-[15px] font-semibold text-[#e7ddd6]">Her 100 TL&apos;lik satışın</div>
            <div className="mt-1.5 font-display text-[40px] leading-[1.05] font-extrabold">
              {yuzTlde(m.oran)}&apos;si maliyet
            </div>
            <p className="mt-2.5 text-[15px] leading-normal text-[#e7ddd6]">
              {durum === "hedefte" ? (
                <>Hedefin {yuzTlde(firma.hedefOran)}. Bu ürün hedefte, fiyatı değiştirmen gerekmiyor.</>
              ) : (
                <>
                  Hedefin {yuzTlde(firma.hedefOran)}. {r.partiAdi === "tepsi" ? "Tepsiyi" : "Partiyi"}{" "}
                  {tlTam(m.partiSatis)} yerine <strong className="text-white">{tlTam(onerilenParti)}</strong> fiyatla
                  satarsan hedefi tutturursun ({r.birim} fiyatı {tl(onerilenBirim)}).
                </>
              )}
            </p>
          </div>

          {satis && (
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
