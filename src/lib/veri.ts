// Ekranların okuduğu hesaplanmış veriler. Girdi her zaman firmanın reçeteleri ve
// hammaddeleridir (veritabanından ya da testte örnek veriden). Satış rakamları
// şimdilik örnek veridir; satış veritabanı gelince (Tur 3) yalnız bu dosya değişir.

import * as ornek from "./ornek-veri";
import {
  type CozulmusRecete,
  type HamHammadde,
  type HamRecete,
  type UrunSatisi,
  degisimYuzdesi,
  durumBul,
  onerilenPartiFiyati,
  receteleriCoz,
  topla,
  urunKari,
  zamEtkisi,
} from "./hesap";

export const gun = ornek.gun;
export const eslestirme = ornek.eslestirme;

export interface FirmaAyari {
  hedefOran: number;
  fiyatAdimi: number;
}

export class Veri {
  readonly cozulmus: Map<string, CozulmusRecete>;

  constructor(
    readonly hamReceteler: HamRecete[],
    readonly hamHammaddeler: HamHammadde[],
    readonly ayar: FirmaAyari,
  ) {
    this.cozulmus = receteleriCoz(hamReceteler, hamHammaddeler);
  }

  // --- Reçeteler ve hammaddeler (gerçek veri) ---

  receteler() {
    return [...this.cozulmus.values()].map((c) => ({
      ...c,
      durum: durumBul(c, this.ayar.hedefOran),
    }));
  }

  recete(id: string) {
    const c = this.cozulmus.get(id);
    if (!c) return null;
    const onerilenParti = onerilenPartiFiyati(c.maliyet.parti, this.ayar.hedefOran, this.ayar.fiyatAdimi);
    return {
      ...c,
      durum: durumBul(c, this.ayar.hedefOran),
      onerilenParti,
      onerilenBirim: onerilenParti / c.recete.verim,
      zamlar: this.zamlananlar().filter((z) => c.recete.bilesenler.some((b) => b.hammaddeId === z.id)),
      /** Bu reçeteyi içinde kullanan reçeteler */
      kullananlar: this.receteler().filter((r) =>
        r.recete.bilesenler.some((b) => b.araReceteId === id),
      ),
    };
  }

  hammaddeler() {
    return this.hamHammaddeler.map((h) => ({
      ...h,
      degisim: h.fiyat !== null && h.oncekiFiyat !== null ? degisimYuzdesi(h.fiyat, h.oncekiFiyat) : 0,
      receteSayisi: this.hamReceteler.filter((r) => r.bilesenler.some((b) => b.hammaddeId === h.id)).length,
    }));
  }

  zamlananlar() {
    return this.hammaddeler().filter((h) => h.degisim > 0);
  }

  /** En çok kaybettiren zam ve en çok etkilenen reçete */
  zamUyarisi() {
    let enBuyuk: { hammadde: string; yuzde: number; recete: CozulmusRecete; partiKaybi: number } | null = null;
    for (const h of this.zamlananlar()) {
      for (const c of this.cozulmus.values()) {
        if (c.ara) continue;
        const kayip = zamEtkisi(c.recete, h.id, h.oncekiFiyat!);
        if (kayip > 0 && (!enBuyuk || kayip > enBuyuk.partiKaybi)) {
          enBuyuk = { hammadde: h.ad, yuzde: h.degisim, recete: c, partiKaybi: kayip };
        }
      }
    }
    return enBuyuk;
  }

  // --- Satışlar (şimdilik örnek veri) ---

  private adaGore(ad: string | null) {
    if (!ad) return null;
    const k = ad.toLocaleLowerCase("tr");
    return [...this.cozulmus.values()].find((c) => c.recete.ad.toLocaleLowerCase("tr") === k) ?? null;
  }

  satislar(): UrunSatisi[] {
    return ornek.satislar.map((s) => {
      const c = this.adaGore(s.receteAdi);
      const maliyet = "maliyet" in s && s.maliyet !== undefined ? s.maliyet : c ? s.miktar * c.maliyet.birim : 0;
      return {
        receteId: c?.recete.id ?? null,
        ad: s.ad,
        kategori: s.kategori,
        birim: s.birim,
        miktar: s.miktar,
        fis: s.fis,
        ciro: s.ciro,
        maliyet,
        degisim: s.degisim,
      };
    });
  }

  gunOzeti() {
    const satislar = this.satislar();
    const ciro = topla(satislar, (s) => s.ciro);
    const fis = topla(ornek.subeler, (s) => s.fis);
    const kar = topla(satislar, (s) => urunKari(s).kar);
    return { ciro, fis, sepet: ciro / fis, kar, karOrani: kar / ciro, degisim: ornek.genelDegisim };
  }

  subeler() {
    return [...ornek.subeler]
      .sort((a, b) => b.ciro - a.ciro)
      .map((s, i) => ({ ...s, sira: i + 1, sepet: s.ciro / s.fis }));
  }

  saatlik() {
    const enCok = Math.max(...ornek.saatlik.map((s) => s.fis));
    return ornek.saatlik.map((s) => ({ ...s, oran: s.fis / enCok, zirve: s.fis === enCok }));
  }

  kategoriPaylari() {
    const satislar = this.satislar();
    const toplam = topla(satislar, (s) => s.ciro);
    const harita = new Map<string, number>();
    for (const s of satislar) harita.set(s.kategori, (harita.get(s.kategori) ?? 0) + s.ciro);
    return [...harita.entries()]
      .map(([ad, ciro]) => ({ ad, ciro, pay: ciro / toplam }))
      .sort((a, b) => (a.ad === "Diğer" ? 1 : b.ad === "Diğer" ? -1 : b.ciro - a.ciro));
  }

  /** Kâra göre sıralı, reçetesi olan ürünler */
  enKazandiranlar(adet = 5) {
    return this.satislar()
      .filter((s) => s.receteId)
      .map((s) => ({ ...s, ...urunKari(s) }))
      .sort((a, b) => b.kar - a.kar)
      .slice(0, adet);
  }

  ayOzeti() {
    const a = ornek.ay;
    const gider = topla(a.kalemler, (k) => k.tutar);
    const kar = a.ciro - gider;
    const zararlilar = this.receteler()
      .filter((r) => r.durum === "zarar")
      .map((r) => {
        const satilan = a.satilan[r.recete.ad] ?? 0;
        return { ...r, satilan, zarar: satilan * (r.maliyet.birim - r.recete.satisFiyati) };
      });
    return {
      etiket: a.etiket,
      ad: a.ad,
      ciro: a.ciro,
      kar,
      karOrani: kar / a.ciro,
      kalemler: a.kalemler.map((k) => ({ ...k, pay: k.tutar / a.ciro })),
      subeler: a.subeler.map((s) => ({ ...s, oran: s.kar / s.ciro })),
      zararlilar,
    };
  }
}

/** Testler ve giriş gerektirmeyen örnek ekranlar için: tamamen örnek veriden */
export function ornekVeri() {
  return new Veri(ornek.receteler, ornek.hammaddeler, { hedefOran: 0.55, fiyatAdimi: 1000 });
}
