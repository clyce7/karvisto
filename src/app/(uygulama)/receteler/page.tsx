import Link from "next/link";
import { Aciklama, Hap, Kart, SayfaBasi, TabloKutusu } from "@/components/ui";
import { tl, yuzTlde } from "@/lib/bicim";
import type { ReceteDurumu } from "@/lib/hesap";
import { firma, receteleriGetir } from "@/lib/veri";

export const metadata = { title: "Reçeteler" };

const durumHapi: Record<ReceteDurumu, { ton: "ink" | "peach" | "mint"; yazi: string }> = {
  zarar: { ton: "ink", yazi: "Zararına satılıyor" },
  ustunde: { ton: "peach", yazi: "Hedefin üstünde" },
  hedefte: { ton: "mint", yazi: "Hedefte" },
};

export default function Receteler() {
  // Önce ilgilenilmesi gerekenler: maliyet oranı en yüksek olan en üstte
  const liste = receteleriGetir().sort((a, b) => b.maliyet.oran - a.maliyet.oran);
  const bekleyen = liste.filter((r) => r.durum !== "hedefte").length;

  return (
    <>
      <SayfaBasi
        ust={`Reçeteler · hedef: her 100 TL'lik satışta en çok ${yuzTlde(firma.hedefOran)} maliyet`}
        baslik={
          bekleyen > 0
            ? `${liste.length} üründen ${bekleyen} tanesi fiyat bekliyor`
            : `${liste.length} ürünün hepsi hedefte`
        }
      />

      <Kart className="px-3 pt-3.5 pb-2.5">
        <TabloKutusu alt="Önce ilgilenmen gerekenler üstte. Ürüne tıklayınca içine ne girdiğini görürsün.">
          <table className="tablo">
            <thead>
              <tr>
                <th>Ürün</th>
                <th>Kategori</th>
                <th className="r">Maliyet</th>
                <th className="r">Satış fiyatı</th>
                <th className="r">100 TL&apos;de maliyet</th>
                <th>Durum</th>
              </tr>
            </thead>
            <tbody>
              {liste.map(({ recete: r, maliyet: m, durum }) => (
                <tr key={r.id}>
                  <td>
                    <Link href={`/receteler/${r.id}`} className="font-bold text-ink">
                      {r.ad}
                    </Link>
                  </td>
                  <td className="text-ink-2">{r.kategori}</td>
                  <td className="r">
                    {tl(m.birim)}/{r.birim}
                  </td>
                  <td className="r">
                    {tl(r.satisFiyati)}/{r.birim}
                  </td>
                  <td className="r font-bold">{yuzTlde(m.oran)}</td>
                  <td>
                    <Hap ton={durumHapi[durum].ton}>{durumHapi[durum].yazi}</Hap>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TabloKutusu>
      </Kart>

      <Aciklama baslik={"“100 TL'de maliyet” ne demek?"}>
        Ürünü 100 TL&apos;ye sattığında kaç lirasının hammadde, işçilik ve gidere gittiğini gösterir.{" "}
        {yuzTlde(firma.hedefOran)}&apos;nin altı hedefte, 100 TL&apos;nin üstü zarar demektir.
      </Aciklama>
    </>
  );
}
