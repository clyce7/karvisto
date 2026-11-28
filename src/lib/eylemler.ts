"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { kurusCoz, sayiCoz } from "./bicim";
import { firmaBul, kullanici, oturum } from "./oturum";
import { subeAdlari } from "./ornek-veri";
import { ornekYukle } from "./ornek-yukle";
import { sunucuIstemcisi } from "./supabase/sunucu";

export type Sonuc = { hata?: string; tamam?: boolean };

const BIRIMLER = ["kg", "lt", "adet"];
const metin = (fd: FormData, ad: string) => String(fd.get(ad) ?? "").trim();

function hataCevir(e: { code?: string; message: string }, ne = "kayıt"): string {
  if (e.code === "23505") return `Bu adla bir ${ne} zaten var.`;
  if (e.code === "23503") return "Bu kayıt reçetelerde kullanılıyor; önce o reçetelerden çıkar.";
  if (e.code === "42501") return "Bu işlem için yetkin yok.";
  if (e.code === "P0001" || e.code === "22023") return e.message;
  return `Kaydedilemedi: ${e.message}`;
}

function yenile() {
  revalidatePath("/", "layout");
}

// --- Giriş -----------------------------------------------------------------

export async function girisKoduGonder(fd: FormData): Promise<Sonuc> {
  const eposta = metin(fd, "eposta").toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta)) return { hata: "E-posta adresini kontrol et." };
  const sb = await sunucuIstemcisi();
  const { error } = await sb.auth.signInWithOtp({ email: eposta, options: { shouldCreateUser: true } });
  if (error) {
    if (error.status === 429) return { hata: "Çok sık denedin. Bir dakika sonra yeniden dene." };
    return { hata: "Kod gönderilemedi. Biraz sonra yeniden dene." };
  }
  return { tamam: true };
}

export async function girisKoduDogrula(fd: FormData): Promise<Sonuc> {
  const eposta = metin(fd, "eposta").toLowerCase();
  const kod = metin(fd, "kod").replace(/\s/g, "");
  if (!/^\d{6}$/.test(kod)) return { hata: "Kod 6 rakamdan oluşur." };
  const sb = await sunucuIstemcisi();
  const { error } = await sb.auth.verifyOtp({ email: eposta, token: kod, type: "email" });
  if (error) return { hata: "Kod yanlış ya da süresi dolmuş. Yeni kod isteyebilirsin." };
  // Firması olmayan (ilk kez giren) kullanıcı doğrudan başlangıç sayfasına gider
  const { count } = await sb.from("firma_uyesi").select("firma_id", { count: "exact", head: true });
  redirect(count ? "/pano" : "/baslangic");
}

export async function cikis() {
  const sb = await sunucuIstemcisi();
  await sb.auth.signOut();
  redirect("/giris");
}

// --- Firma ve şubeler ------------------------------------------------------

export async function firmaOlustur(fd: FormData): Promise<Sonuc> {
  const { sb } = await kullanici();
  if (await firmaBul()) redirect("/pano");
  const ad = metin(fd, "ad");
  const ornek = metin(fd, "baslangic") === "ornek";
  if (!ad) return { hata: "Firma adını yaz." };
  let subeler = metin(fd, "subeler")
    .split(/\r?\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (subeler.length === 0) subeler = ornek ? subeAdlari : ["Merkez"];

  const { data: firmaId, error } = await sb.rpc("firma_olustur", {
    p_ad: ad,
    p_subeler: subeler,
    p_ornek: ornek,
  });
  if (error) return { hata: hataCevir(error, "firma") };
  if (ornek) {
    const h = await ornekYukle(sb, firmaId as string);
    if (h) return { hata: `Firma açıldı ama örnek veriler yüklenemedi: ${h}` };
  }
  yenile();
  redirect("/pano");
}

export async function firmaGuncelle(fd: FormData): Promise<Sonuc> {
  const { sb, firma } = await oturum();
  const ad = metin(fd, "ad");
  const hedef = sayiCoz(metin(fd, "hedef"));
  const adim = Number(metin(fd, "adim"));
  if (!ad) return { hata: "Firma adını yaz." };
  if (hedef === null || hedef < 1 || hedef > 99) return { hata: "Hedef 1 ile 99 TL arasında olmalı." };
  if (![100, 500, 1000].includes(adim)) return { hata: "Yuvarlama adımını seç." };
  const { error } = await sb
    .from("firma")
    .update({ ad, hedef_oran: hedef / 100, fiyat_adimi: adim })
    .eq("id", firma.id);
  if (error) return { hata: hataCevir(error, "firma") };
  yenile();
  return { tamam: true };
}

export async function subeEkle(fd: FormData): Promise<Sonuc> {
  const { sb, firma } = await oturum();
  const ad = metin(fd, "ad");
  if (!ad) return { hata: "Şube adını yaz." };
  const { count } = await sb.from("sube").select("id", { count: "exact", head: true });
  const { error } = await sb.from("sube").insert({ firma_id: firma.id, ad, sira: count ?? 0 });
  if (error) return { hata: hataCevir(error, "şube") };
  yenile();
  return { tamam: true };
}

export async function subeAdi(fd: FormData): Promise<Sonuc> {
  const { sb } = await oturum();
  const ad = metin(fd, "ad");
  if (!ad) return { hata: "Şube adını yaz." };
  const { error } = await sb.from("sube").update({ ad }).eq("id", metin(fd, "id"));
  if (error) return { hata: hataCevir(error, "şube") };
  yenile();
  return { tamam: true };
}

export async function subeSil(fd: FormData): Promise<Sonuc> {
  const { sb } = await oturum();
  const { error } = await sb.from("sube").delete().eq("id", metin(fd, "id"));
  if (error) return { hata: hataCevir(error, "şube") };
  yenile();
  return { tamam: true };
}

// --- Hammaddeler -----------------------------------------------------------

export async function hammaddeEkle(fd: FormData): Promise<Sonuc> {
  const { sb, firma } = await oturum();
  const ad = metin(fd, "ad");
  const birim = metin(fd, "birim");
  const fiyatYazi = metin(fd, "fiyat");
  if (!ad) return { hata: "Hammaddenin adını yaz." };
  if (!BIRIMLER.includes(birim)) return { hata: "Birimi seç." };
  const fiyat = fiyatYazi ? kurusCoz(fiyatYazi) : null;
  if (fiyatYazi && (fiyat === null || fiyat <= 0)) return { hata: "Fiyatı rakamla yaz. Örnek: 1450,50" };

  const { data, error } = await sb
    .from("hammadde")
    .insert({ firma_id: firma.id, ad, birim })
    .select("id")
    .single();
  if (error) return { hata: hataCevir(error, "hammadde") };
  if (fiyat !== null) {
    const { error: fHata } = await sb.rpc("fiyat_gir", { p_hammadde: data.id, p_fiyat: fiyat });
    if (fHata) return { hata: `Hammadde eklendi ama fiyat yazılamadı: ${fHata.message}` };
  }
  yenile();
  return { tamam: true };
}

export async function hammaddeFiyat(fd: FormData): Promise<Sonuc> {
  const { sb } = await oturum();
  const fiyat = kurusCoz(metin(fd, "fiyat"));
  if (fiyat === null || fiyat <= 0) return { hata: "Fiyatı rakamla yaz. Örnek: 1450,50" };
  const { error } = await sb.rpc("fiyat_gir", { p_hammadde: metin(fd, "id"), p_fiyat: fiyat });
  if (error) return { hata: hataCevir(error) };
  yenile();
  return { tamam: true };
}

export async function hammaddeAdi(fd: FormData): Promise<Sonuc> {
  const { sb } = await oturum();
  const ad = metin(fd, "ad");
  if (!ad) return { hata: "Hammaddenin adını yaz." };
  const { error } = await sb.from("hammadde").update({ ad }).eq("id", metin(fd, "id"));
  if (error) return { hata: hataCevir(error, "hammadde") };
  yenile();
  return { tamam: true };
}

export async function hammaddeSil(fd: FormData): Promise<Sonuc> {
  const { sb } = await oturum();
  const { error } = await sb.from("hammadde").delete().eq("id", metin(fd, "id"));
  if (error) return { hata: hataCevir(error) };
  yenile();
  return { tamam: true };
}

// --- Reçeteler -------------------------------------------------------------

function receteAlanlari(fd: FormData): { hata: string } | { satir: Record<string, unknown> } {
  const ad = metin(fd, "ad");
  const ara = metin(fd, "tur") === "ara";
  const birim = metin(fd, "birim");
  const verim = sayiCoz(metin(fd, "verim"));
  const dilimYazi = metin(fd, "dilim");
  const dilim = dilimYazi ? sayiCoz(dilimYazi) : null;
  const fiyatYazi = metin(fd, "satis");
  const satis = fiyatYazi ? kurusCoz(fiyatYazi) : null;
  if (!ad) return { hata: "Reçetenin adını yaz." };
  if (!BIRIMLER.includes(birim)) return { hata: "Satış birimini seç." };
  if (verim === null || verim <= 0) return { hata: "Bir partiden ne kadar çıktığını rakamla yaz. Örnek: 3,2" };
  if (dilimYazi && (dilim === null || dilim < 1 || !Number.isInteger(dilim)))
    return { hata: "Dilim sayısı tam sayı olmalı." };
  if (fiyatYazi && (satis === null || satis <= 0)) return { hata: "Satış fiyatını rakamla yaz. Örnek: 1050" };
  return {
    satir: {
      ad,
      ara,
      kategori: metin(fd, "kategori") || (ara ? "Ara ürün" : "Diğer"),
      parti_adi: metin(fd, "parti") || "parti",
      verim,
      birim,
      dilim,
      satis_fiyati: ara ? null : satis,
      alerjenler: metin(fd, "alerjenler")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    },
  };
}

export async function receteEkle(fd: FormData): Promise<Sonuc> {
  const { sb, firma } = await oturum();
  const a = receteAlanlari(fd);
  if ("hata" in a) return a;
  const { data, error } = await sb
    .from("recete")
    .insert({ ...a.satir, firma_id: firma.id })
    .select("id")
    .single();
  if (error) return { hata: hataCevir(error, "reçete") };
  yenile();
  redirect(`/receteler/${data.id}`);
}

export async function receteGuncelle(fd: FormData): Promise<Sonuc> {
  const { sb } = await oturum();
  const a = receteAlanlari(fd);
  if ("hata" in a) return a;
  const { error } = await sb.from("recete").update(a.satir).eq("id", metin(fd, "id"));
  if (error) return { hata: hataCevir(error, "reçete") };
  yenile();
  return { tamam: true };
}

export async function receteSil(fd: FormData): Promise<Sonuc> {
  const { sb } = await oturum();
  const { error } = await sb.from("recete").delete().eq("id", metin(fd, "id"));
  if (error)
    return {
      hata:
        error.code === "23503"
          ? "Bu ara ürün başka reçetelerde kullanılıyor; önce o reçetelerden çıkar."
          : hataCevir(error),
    };
  yenile();
  redirect("/receteler");
}

export async function satisFiyati(fd: FormData): Promise<Sonuc> {
  const { sb } = await oturum();
  const fiyat = kurusCoz(metin(fd, "satis"));
  if (fiyat === null || fiyat <= 0) return { hata: "Satış fiyatını rakamla yaz. Örnek: 1050" };
  const { error } = await sb.from("recete").update({ satis_fiyati: fiyat }).eq("id", metin(fd, "id"));
  if (error) return { hata: hataCevir(error) };
  yenile();
  return { tamam: true };
}

export async function bilesenEkle(fd: FormData): Promise<Sonuc> {
  const { sb, firma } = await oturum();
  const receteId = metin(fd, "recete");
  const secim = metin(fd, "secim");
  const miktar = sayiCoz(metin(fd, "miktar"));
  const [tur, id] = secim.split(":");
  if ((tur !== "h" && tur !== "a") || !id) return { hata: "Ne ekleyeceğini seç." };
  if (miktar === null || miktar <= 0) return { hata: "Miktarı rakamla yaz. Örnek: 0,85" };
  const { count } = await sb
    .from("recete_bilesen")
    .select("id", { count: "exact", head: true })
    .eq("recete_id", receteId);
  const { error } = await sb.from("recete_bilesen").insert({
    firma_id: firma.id,
    recete_id: receteId,
    tur: tur === "h" ? "hammadde" : "ara",
    hammadde_id: tur === "h" ? id : null,
    ara_recete_id: tur === "a" ? id : null,
    miktar,
    sira: count ?? 0,
  });
  if (error) return { hata: hataCevir(error) };
  yenile();
  return { tamam: true };
}

export async function bilesenMiktar(fd: FormData): Promise<Sonuc> {
  const { sb } = await oturum();
  const miktar = sayiCoz(metin(fd, "miktar"));
  if (miktar === null || miktar <= 0) return { hata: "Miktarı rakamla yaz. Örnek: 0,85" };
  const { error } = await sb.from("recete_bilesen").update({ miktar }).eq("id", metin(fd, "id"));
  if (error) return { hata: hataCevir(error) };
  yenile();
  return { tamam: true };
}

export async function bilesenSil(fd: FormData): Promise<Sonuc> {
  const { sb } = await oturum();
  const { error } = await sb.from("recete_bilesen").delete().eq("id", metin(fd, "id"));
  if (error) return { hata: hataCevir(error) };
  yenile();
  return { tamam: true };
}

/** İşçilik ya da fabrika gideri: parti başına tutar. Boş ya da 0 yazılırsa satır kalkar. */
export async function sabitTutar(fd: FormData): Promise<Sonuc> {
  const { sb, firma } = await oturum();
  const receteId = metin(fd, "recete");
  const tur = metin(fd, "tur");
  if (tur !== "iscilik" && tur !== "gider") return { hata: "Geçersiz istek." };
  const yazi = metin(fd, "tutar");
  const tutar = yazi ? kurusCoz(yazi) : 0;
  if (tutar === null || tutar < 0) return { hata: "Tutarı rakamla yaz. Örnek: 182,40" };

  const { data: var_ } = await sb
    .from("recete_bilesen")
    .select("id")
    .eq("recete_id", receteId)
    .eq("tur", tur)
    .maybeSingle();
  let error;
  if (tutar === 0) {
    if (var_) ({ error } = await sb.from("recete_bilesen").delete().eq("id", var_.id));
  } else if (var_) {
    ({ error } = await sb.from("recete_bilesen").update({ tutar }).eq("id", var_.id));
  } else {
    ({ error } = await sb
      .from("recete_bilesen")
      .insert({ firma_id: firma.id, recete_id: receteId, tur, tutar, sira: tur === "iscilik" ? 900 : 901 }));
  }
  if (error) return { hata: hataCevir(error) };
  yenile();
  return { tamam: true };
}
