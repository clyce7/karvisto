// Ekranların veri kapısı. Şimdilik örnek veriden okur; veritabanı gelince
// yalnız bu dosyanın içi değişir, ekranlar aynı kalır.

import * as ornek from "./ornek-veri";
import {
  type Recete,
  type UrunSatisi,
  degisimYuzdesi,
  onerilenPartiFiyati,
  receteDurumu,
  receteMaliyeti,
  topla,
  urunKari,
  zamEtkisi,
} from "./hesap";

export const firma = ornek.firma;
export const gun = ornek.gun;
export const eslestirme = ornek.eslestirme;

export function receteleriGetir() {
  return ornek.receteler.map((r) => {
    const m = receteMaliyeti(r);
    return { recete: r, maliyet: m, durum: receteDurumu(m.oran, firma.hedefOran) };
  });
}

export function receteGetir(id: string) {
  const r = ornek.receteler.find((x) => x.id === id);
  if (!r) return null;
  const m = receteMaliyeti(r);
  const onerilen = onerilenPartiFiyati(m.parti, firma.hedefOran, firma.fiyatAdimi);
  const satis = satislariGetir().find((s) => s.receteId === id) ?? null;
  return {
    recete: r,
    maliyet: m,
    durum: receteDurumu(m.oran, firma.hedefOran),
    onerilenParti: onerilen,
    onerilenBirim: onerilen / r.verim,
    zamlar: zamlananlar().filter((z) => r.bilesenler.some((b) => b.hammaddeId === z.id)),
    satis,
  };
}

function birimMaliyet(r: Recete) {
  return receteMaliyeti(r).birim;
}

export function satislariGetir(): UrunSatisi[] {
  return ornek.satislar.map((s) => {
    const r = ornek.receteler.find((x) => x.id === s.receteId);
    const maliyet = s.maliyet ?? (r ? s.miktar * birimMaliyet(r) : 0);
    return { ...s, maliyet };
  });
}

export function gunOzeti() {
  const satislar = satislariGetir();
  const ciro = topla(satislar, (s) => s.ciro);
  const fis = topla(ornek.subeler, (s) => s.fis);
  const kar = topla(satislar, (s) => urunKari(s).kar);
  return {
    ciro,
    fis,
    sepet: ciro / fis,
    kar,
    karOrani: kar / ciro,
    degisim: ornek.genelDegisim,
  };
}

export function subeleriGetir() {
  return [...ornek.subeler]
    .sort((a, b) => b.ciro - a.ciro)
    .map((s, i) => ({ ...s, sira: i + 1, sepet: s.ciro / s.fis }));
}

export function saatlikGetir() {
  const enCok = Math.max(...ornek.saatlik.map((s) => s.fis));
  return ornek.saatlik.map((s) => ({ ...s, oran: s.fis / enCok, zirve: s.fis === enCok }));
}

export function kategoriPaylari() {
  const satislar = satislariGetir();
  const toplam = topla(satislar, (s) => s.ciro);
  const harita = new Map<string, number>();
  for (const s of satislar) harita.set(s.kategori, (harita.get(s.kategori) ?? 0) + s.ciro);
  return [...harita.entries()]
    .map(([ad, ciro]) => ({ ad, ciro, pay: ciro / toplam }))
    .sort((a, b) => (a.ad === "Diğer" ? 1 : b.ad === "Diğer" ? -1 : b.ciro - a.ciro));
}

/** Kâra göre sıralı, reçetesi olan ürünler */
export function enKazandiranlar(adet = 5) {
  return satislariGetir()
    .filter((s) => s.receteId)
    .map((s) => ({ ...s, ...urunKari(s) }))
    .sort((a, b) => b.kar - a.kar)
    .slice(0, adet);
}

export function hammaddeleriGetir() {
  return ornek.hammaddeler.map((h) => ({
    ...h,
    degisim: h.fiyat !== null && h.oncekiFiyat !== null ? degisimYuzdesi(h.fiyat, h.oncekiFiyat) : 0,
    receteSayisi: ornek.receteler.filter((r) => r.bilesenler.some((b) => b.hammaddeId === h.id)).length,
  }));
}

export function zamlananlar() {
  return hammaddeleriGetir().filter((h) => h.degisim > 0);
}

/** Panodaki zam uyarısı: en çok kaybettiren zam ve en çok etkilenen reçete */
export function zamUyarisi() {
  let enBuyuk: { hammadde: string; yuzde: number; recete: Recete; partiKaybi: number } | null = null;
  for (const h of zamlananlar()) {
    for (const r of ornek.receteler) {
      const kayip = zamEtkisi(r, h.id, h.oncekiFiyat!);
      if (kayip > 0 && (!enBuyuk || kayip > enBuyuk.partiKaybi)) {
        enBuyuk = { hammadde: h.ad, yuzde: h.degisim, recete: r, partiKaybi: kayip };
      }
    }
  }
  return enBuyuk;
}

export function ayOzeti() {
  const a = ornek.ay;
  const gider = topla(a.kalemler, (k) => k.tutar);
  const kar = a.ciro - gider;
  const zararlilar = receteleriGetir()
    .filter((r) => r.durum === "zarar")
    .map((r) => {
      const satilan = a.satilan[r.recete.id] ?? 0;
      return {
        ...r,
        satilan,
        zarar: satilan * (r.maliyet.birim - r.recete.satisFiyati),
      };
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
