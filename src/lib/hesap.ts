// Bütün maliyet ve kâr hesapları bu dosyadadır; ekranlar hesap yapmaz, buradan okur.
// Para kuruş cinsindendir. Ara sonuçlar yuvarlanmaz; yuvarlama yalnız en sonda yapılır.

export type Birim = "kg" | "lt" | "adet";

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
  /** ara ürün ise hangi reçete olduğu */
  araReceteId?: string;
  /** veritabanındaki bileşen satırı */
  id?: string;
  /** fiyatı bilinmediği için 0 sayılan satır */
  eksik?: boolean;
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
  /** ara ürün: satılmaz, başka reçetelerin içine girer */
  ara?: boolean;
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

// ---------------------------------------------------------------------------
// Veritabanındaki ham kayıtlardan hesaplanabilir reçeteye
// ---------------------------------------------------------------------------

export interface HamHammadde {
  id: string;
  ad: string;
  birim: Birim;
  /** kuruş; null = fiyat girilmemiş */
  fiyat: number | null;
  oncekiFiyat: number | null;
  fiyatTarihi: string | null;
}

export interface HamBilesen {
  id: string;
  tur: BilesenTuru;
  hammaddeId: string | null;
  araReceteId: string | null;
  miktar: number | null;
  tutar: number | null;
}

export interface HamRecete {
  id: string;
  ad: string;
  kategori: string;
  partiAdi: string;
  verim: number;
  birim: Birim;
  dilim: number | null;
  satisFiyati: number | null;
  alerjenler: string[];
  ara: boolean;
  bilesenler: HamBilesen[];
}

export type Durum = ReceteDurumu | "fiyat-eksik" | "satis-yok" | "bos";

export interface CozulmusRecete {
  recete: Recete;
  maliyet: ReceteMaliyeti;
  /** Fiyatı girilmemiş hammaddelerin adları (iç içe ara ürünlerdekiler dahil) */
  eksikler: string[];
  ara: boolean;
  satisVar: boolean;
}

/**
 * Ham reçeteleri hesaplanabilir hâle getirir: hammadde fiyatlarını yerine koyar,
 * ara ürünlerin birim maliyetini (iç içe olsa da) çözer.
 */
export function receteleriCoz(
  receteler: HamRecete[],
  hammaddeler: HamHammadde[],
): Map<string, CozulmusRecete> {
  const hm = new Map(hammaddeler.map((h) => [h.id, h]));
  const rm = new Map(receteler.map((r) => [r.id, r]));
  const sonuc = new Map<string, CozulmusRecete>();
  const yolda = new Set<string>();

  function coz(id: string): CozulmusRecete | null {
    const hazir = sonuc.get(id);
    if (hazir) return hazir;
    const r = rm.get(id);
    if (!r || yolda.has(id)) return null; // kayıp ya da döngü: 0 sayılır
    yolda.add(id);

    const eksikler = new Set<string>();
    const bilesenler: Bilesen[] = r.bilesenler.map((b) => {
      if (b.tur === "iscilik" || b.tur === "gider") {
        return {
          id: b.id,
          tur: b.tur,
          ad: b.tur === "iscilik" ? "İşçilik" : "Fabrika giderleri",
          birimFiyat: b.tutar ?? 0,
        };
      }
      if (b.tur === "hammadde") {
        const h = b.hammaddeId ? hm.get(b.hammaddeId) : undefined;
        const eksik = !h || h.fiyat === null;
        if (eksik) eksikler.add(h?.ad ?? "Silinmiş hammadde");
        return {
          id: b.id,
          tur: b.tur,
          ad: h?.ad ?? "Silinmiş hammadde",
          miktar: b.miktar ?? 0,
          birim: h?.birim ?? "kg",
          birimFiyat: h?.fiyat ?? 0,
          hammaddeId: b.hammaddeId ?? undefined,
          eksik,
        };
      }
      const alt = b.araReceteId ? coz(b.araReceteId) : null;
      alt?.eksikler.forEach((e) => eksikler.add(e));
      return {
        id: b.id,
        tur: b.tur,
        ad: alt?.recete.ad ?? rm.get(b.araReceteId ?? "")?.ad ?? "Silinmiş ara ürün",
        miktar: b.miktar ?? 0,
        birim: alt?.recete.birim ?? "kg",
        birimFiyat: alt?.maliyet.birim ?? 0,
        araReceteId: b.araReceteId ?? undefined,
        eksik: !alt,
      };
    });

    const recete: Recete = {
      id: r.id,
      ad: r.ad,
      kategori: r.kategori,
      partiAdi: r.partiAdi,
      verim: r.verim,
      birim: r.birim,
      dilim: r.dilim ?? undefined,
      satisFiyati: r.satisFiyati ?? 0,
      alerjenler: r.alerjenler,
      bilesenler,
      ara: r.ara,
    };
    const c: CozulmusRecete = {
      recete,
      maliyet: receteMaliyeti(recete),
      eksikler: [...eksikler],
      ara: r.ara,
      satisVar: r.satisFiyati !== null && r.satisFiyati > 0,
    };
    yolda.delete(id);
    sonuc.set(id, c);
    return c;
  }

  for (const r of receteler) coz(r.id);
  return sonuc;
}

export function durumBul(c: CozulmusRecete, hedef: number): Durum {
  if (c.recete.bilesenler.length === 0) return "bos";
  if (c.eksikler.length > 0) return "fiyat-eksik";
  if (!c.satisVar) return "satis-yok";
  return receteDurumu(c.maliyet.oran, hedef);
}
