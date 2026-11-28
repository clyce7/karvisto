import Link from "next/link";
import { Aciklama, BosDurum, Dugme, Hap, Kart, SayfaBasi, TabloKutusu } from "@/components/ui";
import { tl, yuzTlde } from "@/lib/bicim";
import type { Durum } from "@/lib/hesap";
import { oturum, veri } from "@/lib/oturum";

export const metadata = { title: "Reçeteler" };

const durumHapi: Record<Durum, { ton: "ink" | "peach" | "mint" | "sun" | "soft"; yazi: string; sira: number }> = {
  zarar: { ton: "ink", yazi: "Zararına satılıyor", sira: 0 },
  "fiyat-eksik": { ton: "sun", yazi: "Hammadde fiyatı eksik", sira: 1 },
  ustunde: { ton: "peach", yazi: "Hedefin üstünde", sira: 2 },
  bos: { ton: "sun", yazi: "İçeriği boş", sira: 3 },
  "satis-yok": { ton: "soft", yazi: "Satış fiyatı yok", sira: 4 },
  hedefte: { ton: "mint", yazi: "Hedefte", sira: 5 },
};

function Sekme({ href, secili, children }: { href: string; secili: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={secili ? "page" : undefined}
      className={`flex h-10 items-center rounded-full px-[18px] text-sm no-underline ${
        secili ? "bg-white font-bold text-ink" : "font-semibold text-ink-2 hover:text-ink"
      }`}
    >
      {children}
    </Link>
  );
}

export default async function Receteler({ searchParams }: PageProps<"/receteler">) {
  const { firma } = await oturum();
  const v = await veri();
  const araSekmesi = (await searchParams).sekme === "ara";
  const hepsi = v.receteler();
  const satistakiler = hepsi.filter((r) => !r.ara);
  const aralar = hepsi.filter((r) => r.ara);
  // Önce ilgilenilmesi gerekenler; aynı durumdakiler maliyet oranına göre
  const liste = (araSekmesi ? aralar : satistakiler).sort(
    (a, b) =>
      durumHapi[a.durum].sira - durumHapi[b.durum].sira ||
      b.maliyet.oran - a.maliyet.oran ||
      a.recete.ad.localeCompare(b.recete.ad, "tr"),
  );
  const bekleyen = satistakiler.filter((r) => r.durum !== "hedefte").length;

  return (
    <>
      <SayfaBasi
        ust={`Reçeteler · hedef: her 100 TL'lik satışta en çok ${yuzTlde(firma.hedefOran)} maliyet`}
        baslik={
          satistakiler.length === 0
            ? "Henüz reçete yok"
            : bekleyen > 0
              ? `${satistakiler.length} üründen ${bekleyen} tanesi ilgi bekliyor`
              : `${satistakiler.length} ürünün hepsi hedefte`
        }
      >
        <Dugme href="/receteler/yeni?tur=ara">Yeni ara ürün</Dugme>
        <Dugme tur="ana" href="/receteler/yeni">
          Yeni reçete
        </Dugme>
      </SayfaBasi>

      <div className="flex">
        <div className="flex flex-wrap gap-1.5 rounded-[24px] bg-soft p-1">
          <Sekme href="/receteler" secili={!araSekmesi}>
            Satıştakiler · {satistakiler.length}
          </Sekme>
          <Sekme href="/receteler?sekme=ara" secili={araSekmesi}>
            Ara ürünler · {aralar.length}
          </Sekme>
        </div>
      </div>

      {liste.length === 0 ? (
        <BosDurum
          baslik={araSekmesi ? "Ara ürün yok" : "İlk reçeteni gir"}
          eylem={
            <Dugme tur="ana" href={araSekmesi ? "/receteler/yeni?tur=ara" : "/receteler/yeni"}>
              {araSekmesi ? "Yeni ara ürün" : "Yeni reçete"}
            </Dugme>
          }
        >
          {araSekmesi
            ? "Hamur, şerbet, krema gibi satmadığın ama başka ürünlerin içine giren şeyleri burada tutarsın."
            : "Bir tepsiye ya da partiye ne kadar ne girdiğini yaz; maliyetini ve önerilen satış fiyatını biz hesaplarız."}
        </BosDurum>
      ) : (
        <Kart className="px-3 pt-3.5 pb-2.5">
          <TabloKutusu alt="Önce ilgilenmen gerekenler üstte. Ürüne tıklayınca içine ne girdiğini görür, değiştirirsin.">
            <table className="tablo">
              <thead>
                <tr>
                  <th>{araSekmesi ? "Ara ürün" : "Ürün"}</th>
                  {!araSekmesi && <th>Kategori</th>}
                  <th className="r">Maliyet</th>
                  {!araSekmesi && <th className="r">Satış fiyatı</th>}
                  {!araSekmesi && <th className="r">100 TL&apos;de maliyet</th>}
                  {araSekmesi ? <th className="r">Bir seferde</th> : <th>Durum</th>}
                </tr>
              </thead>
              <tbody>
                {liste.map(({ recete: r, maliyet: m, durum, satisVar }) => (
                  <tr key={r.id}>
                    <td>
                      <Link href={`/receteler/${r.id}`} className="font-bold text-ink">
                        {r.ad}
                      </Link>
                    </td>
                    {!araSekmesi && <td className="text-ink-2">{r.kategori}</td>}
                    <td className="r">
                      {tl(m.birim)}/{r.birim}
                    </td>
                    {!araSekmesi && <td className="r">{satisVar ? `${tl(r.satisFiyati)}/${r.birim}` : "—"}</td>}
                    {!araSekmesi && <td className="r font-bold">{satisVar ? yuzTlde(m.oran) : "—"}</td>}
                    {araSekmesi ? (
                      <td className="r">
                        {r.verim.toLocaleString("tr-TR")} {r.birim}
                      </td>
                    ) : (
                      <td>
                        <Hap ton={durumHapi[durum].ton}>{durumHapi[durum].yazi}</Hap>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </TabloKutusu>
        </Kart>
      )}

      <Aciklama baslik={"“100 TL'de maliyet” ne demek?"} sag={<Dugme href="/ayarlar">Hedefi değiştir</Dugme>}>
        Ürünü 100 TL&apos;ye sattığında kaç lirasının hammadde, işçilik ve gidere gittiğini gösterir.{" "}
        {yuzTlde(firma.hedefOran)}&apos;nin altı hedefte, 100 TL&apos;nin üstü zarar demektir.
      </Aciklama>
    </>
  );
}
