import type { SupabaseClient } from "@supabase/supabase-js";
import * as ornek from "./ornek-veri";

/** Örnek hammadde ve reçeteleri firmaya yazar. Hata olursa mesajını döndürür. */
export async function ornekYukle(sb: SupabaseClient, firmaId: string): Promise<string | null> {
  const { data: hSatir, error: hHata } = await sb
    .from("hammadde")
    .insert(
      ornek.hammaddeler.map((h) => ({
        firma_id: firmaId,
        ad: h.ad,
        birim: h.birim,
        fiyat: h.fiyat,
        onceki_fiyat: h.oncekiFiyat,
        fiyat_tarihi: h.fiyatTarihi,
      })),
    )
    .select("id, ad");
  if (hHata) return hHata.message;
  const hId = new Map(ornek.hammaddeler.map((h) => [h.id, hSatir!.find((s) => s.ad === h.ad)!.id]));

  const { data: rSatir, error: rHata } = await sb
    .from("recete")
    .insert(
      ornek.receteler.map((r) => ({
        firma_id: firmaId,
        ad: r.ad,
        kategori: r.kategori,
        parti_adi: r.partiAdi,
        verim: r.verim,
        birim: r.birim,
        dilim: r.dilim,
        satis_fiyati: r.satisFiyati,
        alerjenler: r.alerjenler,
        ara: r.ara,
      })),
    )
    .select("id, ad");
  if (rHata) return rHata.message;
  const rId = new Map(ornek.receteler.map((r) => [r.id, rSatir!.find((s) => s.ad === r.ad)!.id]));

  const { error: bHata } = await sb.from("recete_bilesen").insert(
    ornek.receteler.flatMap((r) =>
      r.bilesenler.map((b, i) => ({
        firma_id: firmaId,
        recete_id: rId.get(r.id),
        tur: b.tur,
        hammadde_id: b.hammaddeId ? hId.get(b.hammaddeId) : null,
        ara_recete_id: b.araReceteId ? rId.get(b.araReceteId) : null,
        miktar: b.miktar,
        tutar: b.tutar,
        sira: i,
      })),
    ),
  );
  return bHata ? bHata.message : null;
}
