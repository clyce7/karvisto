import { redirect } from "next/navigation";
import { cache } from "react";
import type { HamHammadde, HamRecete } from "./hesap";
import { sunucuIstemcisi } from "./supabase/sunucu";
import { Veri } from "./veri";

export interface Firma {
  id: string;
  ad: string;
  hedefOran: number;
  fiyatAdimi: number;
  ornek: boolean;
}

/** Giriş yapan kullanıcı; yoksa giriş sayfasına yollar. İstek başına bir kez çalışır. */
export const kullanici = cache(async () => {
  const sb = await sunucuIstemcisi();
  const { data } = await sb.auth.getClaims();
  const c = data?.claims;
  if (!c) redirect("/giris");
  return { sb, id: c.sub as string, eposta: (c.email as string | undefined) ?? "" };
});

/** Kullanıcının firması; yoksa null */
export const firmaBul = cache(async (): Promise<Firma | null> => {
  const { sb, id } = await kullanici();
  const { data, error } = await sb
    .from("firma_uyesi")
    .select("firma:firma_id (id, ad, hedef_oran, fiyat_adimi, ornek)")
    .eq("kullanici_id", id)
    .order("olusturuldu")
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`Firma okunamadı: ${error.message}`);
  const f = data?.firma as unknown as
    | { id: string; ad: string; hedef_oran: number; fiyat_adimi: number; ornek: boolean }
    | undefined;
  if (!f) return null;
  return { id: f.id, ad: f.ad, hedefOran: Number(f.hedef_oran), fiyatAdimi: f.fiyat_adimi, ornek: f.ornek };
});

/** Kullanıcı + firma; firması yoksa başlangıç sayfasına yollar */
export const oturum = cache(async () => {
  const k = await kullanici();
  const firma = await firmaBul();
  if (!firma) redirect("/baslangic");
  return { ...k, firma };
});

interface ReceteSatiri {
  id: string;
  ad: string;
  kategori: string;
  parti_adi: string;
  verim: number;
  birim: HamRecete["birim"];
  dilim: number | null;
  satis_fiyati: number | null;
  alerjenler: string[];
  ara: boolean;
  recete_bilesen: {
    id: string;
    tur: HamRecete["bilesenler"][number]["tur"];
    hammadde_id: string | null;
    ara_recete_id: string | null;
    miktar: number | null;
    tutar: number | null;
    sira: number;
    olusturuldu: string;
  }[];
}

/** Firmanın bütün reçete ve hammaddelerini okuyup hesaplanmış veriyi döndürür */
export const veri = cache(async () => {
  const { sb, firma } = await oturum();
  const [h, r] = await Promise.all([
    sb.from("hammadde").select("id, ad, birim, fiyat, onceki_fiyat, fiyat_tarihi").order("ad"),
    sb
      .from("recete")
      .select(
        "id, ad, kategori, parti_adi, verim, birim, dilim, satis_fiyati, alerjenler, ara, recete_bilesen!recete_bilesen_recete_id_firma_id_fkey (id, tur, hammadde_id, ara_recete_id, miktar, tutar, sira, olusturuldu)",
      )
      .order("ad"),
  ]);
  if (h.error) throw new Error(`Hammaddeler okunamadı: ${h.error.message}`);
  if (r.error) throw new Error(`Reçeteler okunamadı: ${r.error.message}`);

  const hammaddeler: HamHammadde[] = (h.data ?? []).map((x) => ({
    id: x.id,
    ad: x.ad,
    birim: x.birim,
    fiyat: x.fiyat === null ? null : Number(x.fiyat),
    oncekiFiyat: x.onceki_fiyat === null ? null : Number(x.onceki_fiyat),
    fiyatTarihi: x.fiyat_tarihi,
  }));
  const receteler: HamRecete[] = ((r.data ?? []) as unknown as ReceteSatiri[]).map((x) => ({
    id: x.id,
    ad: x.ad,
    kategori: x.kategori,
    partiAdi: x.parti_adi,
    verim: Number(x.verim),
    birim: x.birim,
    dilim: x.dilim,
    satisFiyati: x.satis_fiyati === null ? null : Number(x.satis_fiyati),
    alerjenler: x.alerjenler ?? [],
    ara: x.ara,
    bilesenler: [...x.recete_bilesen]
      .sort((a, b) => a.sira - b.sira || a.olusturuldu.localeCompare(b.olusturuldu))
      .map((b) => ({
        id: b.id,
        tur: b.tur,
        hammaddeId: b.hammadde_id,
        araReceteId: b.ara_recete_id,
        miktar: b.miktar === null ? null : Number(b.miktar),
        tutar: b.tutar === null ? null : Number(b.tutar),
      })),
  }));

  return new Veri(receteler, hammaddeler, { hedefOran: firma.hedefOran, fiyatAdimi: firma.fiyatAdimi });
});
