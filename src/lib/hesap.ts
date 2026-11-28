// Bütün maliyet ve kâr hesapları bu dosyadadır; ekranlar hesap yapmaz, buradan okur.
// Para kuruş cinsindendir. Ara sonuçlar yuvarlanmaz; yuvarlama yalnız en sonda yapılır.

export type Birim = "kg" | "adet";

export type BilesenTuru = "hammadde" | "ara" | "iscilik" | "gider";

export interface Bilesen {
  tur: BilesenTuru;
  ad: string;
  /** hammadde/ara için miktar; işçilik ve giderde kullanılmaz */
  miktar?: number;
  birim?: Birim;
  /** hammadde/ara için birim fiyat (kuruş); işçilik ve giderde tutarın kendisi */
  birimFiyat: number;
  /** hammadde ise hangi hammadde olduğu */
  hammaddeId?: string;
}

export interface Recete {
  id: string;
  ad: string;
  kategori: string;
  /** Bir partinin adı: tepsi, parti... */
  partiAdi: string;
  /** Bir partiden çıkan toplam miktar (satış birimi cinsinden) */
  verim: number;
  birim: Birim;
  /** Tepsi dilimleniyorsa dilim sayısı */
  dilim?: number;
  /** Satış fiyatı, satış birimi başına (kuruş) */
  satisFiyati: number;
  alerjenler: string[];
  bilesenler: Bilesen[];
}

export function bilesenTutari(b: Bilesen): number {
  if (b.tur === "iscilik" || b.tur === "gider") return b.birimFiyat;
  return (b.miktar ?? 0) * b.birimFiyat;
}

export interface ReceteMaliyeti {
  /** Bir partinin (tepsinin) toplam maliyeti */
  parti: number;
  /** Satış birimi (kg/adet) başına maliyet */
  birim: number;
  /** Dilim başına maliyet; dilim yoksa null */
  dilim: number | null;
  /** Bir partinin satış tutarı */
  partiSatis: number;
  /** Maliyet / satış (0,599 = 100 TL'de 59,90 TL maliyet) */
  oran: number;
  /** Bileşen bileşen tutar ve maliyetteki payı (0-1) */
  satirlar: { bilesen: Bilesen; tutar: number; pay: number }[];
}

export function receteMaliyeti(r: Recete): ReceteMaliyeti {
  const tutarlar = r.bilesenler.map(bilesenTutari);
  const parti = tutarlar.reduce((a, b) => a + b, 0);
  const partiSatis = r.satisFiyati * r.verim;
  return {
    parti,
    birim: parti / r.verim,
    dilim: r.dilim ? parti / r.dilim : null,
    partiSatis,
    oran: partiSatis > 0 ? parti / partiSatis : 0,
    satirlar: r.bilesenler.map((bilesen, i) => ({
      bilesen,
      tutar: tutarlar[i],
      pay: parti > 0 ? tutarlar[i] / parti : 0,
    })),
  };
}

export type ReceteDurumu = "hedefte" | "ustunde" | "zarar";

/** hedef: 0,55 = 100 TL'lik satışta en çok 55 TL maliyet */
export function receteDurumu(oran: number, hedef: number): ReceteDurumu {
  if (oran >= 1) return "zarar";
  if (oran > hedef) return "ustunde";
  return "hedefte";
}

/**
 * Hedef orana göre önerilen parti fiyatı; adım kadar yukarı yuvarlanır.
 * adim kuruş cinsindendir (1000 = 10 TL).
 */
export function onerilenPartiFiyati(
  partiMaliyeti: number,
  hedef: number,
  adim = 1000,
): number {
  const ham = partiMaliyeti / hedef;
  return Math.ceil(ham / adim - 1e-9) * adim;
}

/** Bir hammadde zamlanınca bu reçetenin parti maliyeti kaç kuruş artar */
export function zamEtkisi(r: Recete, hammaddeId: string, eskiFiyat: number): number {
  return r.bilesenler
    .filter((b) => b.hammaddeId === hammaddeId)
    .reduce((t, b) => t + (b.miktar ?? 0) * (b.birimFiyat - eskiFiyat), 0);
}

export function degisimYuzdesi(yeni: number, eski: number): number {
  if (eski === 0) return 0;
  return ((yeni - eski) / eski) * 100;
}

export interface UrunSatisi {
  receteId: string | null;
  ad: string;
  kategori: string;
  birim: Birim;
  miktar: number;
  fis: number;
  /** kuruş */
  ciro: number;
  /** Satılan miktarın toplam maliyeti (kuruş) */
  maliyet: number;
  /** Geçen haftanın aynı gününe göre ciro değişimi, yüzde */
  degisim: number;
}

export function urunKari(u: UrunSatisi) {
  const kar = u.ciro - u.maliyet;
  return { kar, oran: u.ciro > 0 ? kar / u.ciro : 0 };
}

export function topla<T>(liste: T[], sec: (x: T) => number): number {
  return liste.reduce((t, x) => t + sec(x), 0);
}
