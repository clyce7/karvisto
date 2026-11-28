// ÖRNEK VERİ. Buradaki firma, şube ve rakamların hepsi kurgusaldır.
//  * Hammaddeler ve reçeteler: "Örnek verilerle başla" seçilince veritabanına yazılır
//    (src/lib/ornek-yukle.ts) ve testlerin doğrulama örneğidir.
//  * Şubeler ve satışlar: satış veritabanı (Tur 3) gelene kadar örnek firmanın
//    Pano, Satışlar, Şubeler ve Kâr-Zarar ekranlarını besler.

import type { HamHammadde, HamRecete } from "./hesap";

const TL = 100; // kuruş

export const gun = { etiket: "27 Kasım Cuma", kiyas: "geçen cumaya göre", alindi: "06.00" };

export const hammaddeler: HamHammadde[] = [
  { id: "fistik", ad: "Antep fıstığı", birim: "kg", fiyat: 1450 * TL, oncekiFiyat: 134259, fiyatTarihi: "2026-11-24" },
  { id: "yumurta", ad: "Yumurta", birim: "adet", fiyat: 420, oncekiFiyat: 400, fiyatTarihi: "2026-11-20" },
  { id: "un", ad: "Un (baklavalık)", birim: "kg", fiyat: 24 * TL, oncekiFiyat: 2350, fiyatTarihi: "2026-11-17" },
  { id: "ceviz", ad: "Ceviz içi", birim: "kg", fiyat: 610 * TL, oncekiFiyat: 63017, fiyatTarihi: "2026-11-12" },
  { id: "tereyagi", ad: "Tereyağı (sade)", birim: "kg", fiyat: 520 * TL, oncekiFiyat: null, fiyatTarihi: "2026-11-03" },
  { id: "seker", ad: "Toz şeker", birim: "kg", fiyat: 3850, oncekiFiyat: null, fiyatTarihi: "2026-11-03" },
  { id: "peynir", ad: "Beyaz peynir", birim: "kg", fiyat: 265 * TL, oncekiFiyat: null, fiyatTarihi: "2026-11-01" },
  { id: "susam", ad: "Susam", birim: "kg", fiyat: 142 * TL, oncekiFiyat: null, fiyatTarihi: "2026-11-01" },
  { id: "pekmez", ad: "Pekmez", birim: "kg", fiyat: 95 * TL, oncekiFiyat: null, fiyatTarihi: "2026-11-01" },
  { id: "kaymak", ad: "Kaymak", birim: "kg", fiyat: null, oncekiFiyat: null, fiyatTarihi: null },
];

let sayac = 0;
const sira = () => `b${++sayac}`;
const h = (hammaddeId: string, miktar: number) => ({
  id: sira(), tur: "hammadde" as const, hammaddeId, araReceteId: null, miktar, tutar: null,
});
const ara = (araReceteId: string, miktar: number) => ({
  id: sira(), tur: "ara" as const, hammaddeId: null, araReceteId, miktar, tutar: null,
});
const iscilik = (tutar: number) => ({
  id: sira(), tur: "iscilik" as const, hammaddeId: null, araReceteId: null, miktar: null, tutar,
});
const gider = (tutar: number) => ({
  id: sira(), tur: "gider" as const, hammaddeId: null, araReceteId: null, miktar: null, tutar,
});

export const receteler: HamRecete[] = [
  // Ara ürünler: 10 kg'lık parti; kg maliyeti hamur 29,50 TL, şerbet 30,00 TL
  {
    id: "baklava-hamuru", ad: "Baklava hamuru", kategori: "Ara ürün", ara: true,
    partiAdi: "parti", verim: 10, birim: "kg", dilim: null, satisFiyati: null, alerjenler: ["Gluten", "Yumurta"],
    bilesenler: [h("un", 7), h("yumurta", 10), iscilik(8500)],
  },
  {
    id: "serbet", ad: "Şerbet", kategori: "Ara ürün", ara: true,
    partiAdi: "kazan", verim: 10, birim: "kg", dilim: null, satisFiyati: null, alerjenler: [],
    bilesenler: [h("seker", 6), iscilik(6900)],
  },
  {
    id: "fistikli-baklava", ad: "Fıstıklı Baklava", kategori: "Baklava", ara: false,
    partiAdi: "tepsi", verim: 3.2, birim: "kg", dilim: 64, satisFiyati: 1050 * TL,
    alerjenler: ["Gluten", "Süt", "Sert kabuklu yemiş"],
    bilesenler: [h("fistik", 0.85), h("tereyagi", 0.9), ara("baklava-hamuru", 1.6), ara("serbet", 1.57), iscilik(18240), gider(3500)],
  },
  {
    id: "cevizli-baklava", ad: "Cevizli Baklava", kategori: "Baklava", ara: false,
    partiAdi: "tepsi", verim: 3.2, birim: "kg", dilim: 64, satisFiyati: 780 * TL,
    alerjenler: ["Gluten", "Süt", "Sert kabuklu yemiş"],
    bilesenler: [h("ceviz", 1.3), h("tereyagi", 0.9), ara("baklava-hamuru", 1.6), ara("serbet", 1.57), iscilik(18240), gider(3670)],
  },
  {
    id: "su-boregi", ad: "Su Böreği", kategori: "Börek", ara: false,
    partiAdi: "tepsi", verim: 5, birim: "kg", dilim: null, satisFiyati: 420 * TL,
    alerjenler: ["Gluten", "Süt", "Yumurta"],
    bilesenler: [h("peynir", 1.6), h("tereyagi", 0.7), h("yumurta", 20), h("un", 2), iscilik(22000), gider(4000)],
  },
  {
    id: "simit", ad: "Simit", kategori: "Simit ve poğaça", ara: false,
    partiAdi: "parti", verim: 100, birim: "adet", dilim: null, satisFiyati: 15 * TL,
    alerjenler: ["Gluten", "Susam"],
    bilesenler: [h("un", 8), h("susam", 1.2), h("pekmez", 1), iscilik(15000), gider(3260)],
  },
  {
    id: "pogaca", ad: "Poğaça", kategori: "Simit ve poğaça", ara: false,
    partiAdi: "parti", verim: 100, birim: "adet", dilim: null, satisFiyati: 20 * TL,
    alerjenler: ["Gluten", "Süt", "Yumurta"],
    bilesenler: [h("peynir", 1.5), h("tereyagi", 0.3), h("un", 6), h("yumurta", 10), iscilik(14000), gider(3050)],
  },
  {
    id: "kuru-pasta", ad: "Kuru Pasta", kategori: "Diğer", ara: false,
    partiAdi: "parti", verim: 4, birim: "kg", dilim: null, satisFiyati: 300 * TL,
    alerjenler: ["Gluten", "Süt", "Yumurta"],
    bilesenler: [h("tereyagi", 1.6), h("un", 1.5), h("yumurta", 8), h("seker", 0.8), iscilik(30000), gider(3960)],
  },
];

export const subeAdlari = [
  "Merkez", "Çarşı", "Sahil", "Üniversite", "Sanayi", "Terminal",
  "Hastane", "Yenimahalle", "Kale", "İstasyon", "Organize",
];

export const subeler = [
  { id: "merkez", ad: "Merkez", ciro: 78400 * TL, fis: 520, degisim: 8.1 },
  { id: "carsi", ad: "Çarşı", ciro: 61250 * TL, fis: 441, degisim: 5.4 },
  { id: "sahil", ad: "Sahil", ciro: 55900 * TL, fis: 372, degisim: 11.2 },
  { id: "universite", ad: "Üniversite", ciro: 47300 * TL, fis: 398, degisim: 7.9 },
  { id: "sanayi", ad: "Sanayi", ciro: 42150 * TL, fis: 289, degisim: -14.0 },
  { id: "terminal", ad: "Terminal", ciro: 39800 * TL, fis: 301, degisim: 6.3 },
  { id: "hastane", ad: "Hastane", ciro: 37600 * TL, fis: 262, degisim: 9.0 },
  { id: "yenimahalle", ad: "Yenimahalle", ciro: 35200 * TL, fis: 247, degisim: 4.2 },
  { id: "kale", ad: "Kale", ciro: 32450 * TL, fis: 221, degisim: 7.5 },
  { id: "istasyon", ad: "İstasyon", ciro: 29900 * TL, fis: 196, degisim: 10.8 },
  { id: "organize", ad: "Organize", ciro: 26300 * TL, fis: 165, degisim: 12.6 },
];

/** Tüm şubelerin toplamı için geçen haftaya göre değişimler */
export const genelDegisim = { ciro: 6.2, fis: 3.1, sepet: 3.0 };

export const saatlik = [141, 247, 330, 238, 186, 216, 290, 260, 193, 223, 305, 372, 262, 149].map(
  (fis, i) => ({ saat: 7 + i, fis }),
);

/**
 * Dünkü satışlar. Ürün, reçeteye adıyla bağlanır; maliyet = miktar × reçetenin
 * güncel birim maliyeti (veri.ts hesaplar). "maliyet" verilmişse o kullanılır.
 */
export const satislar = [
  { receteAdi: "Fıstıklı Baklava", ad: "Fıstıklı Baklava", kategori: "Baklava", birim: "kg" as const, miktar: 182, fis: 612, ciro: 191100 * TL, degisim: 9.4 },
  { receteAdi: "Su Böreği", ad: "Su Böreği", kategori: "Börek", birim: "kg" as const, miktar: 240, fis: 804, ciro: 100800 * TL, degisim: 2.1 },
  { receteAdi: "Cevizli Baklava", ad: "Cevizli Baklava", kategori: "Baklava", birim: "kg" as const, miktar: 96, fis: 318, ciro: 74880 * TL, degisim: -4.8 },
  { receteAdi: "Simit", ad: "Simit", kategori: "Simit ve poğaça", birim: "adet" as const, miktar: 2150, fis: 1240, ciro: 32250 * TL, degisim: 6.0 },
  { receteAdi: "Poğaça", ad: "Poğaça", kategori: "Simit ve poğaça", birim: "adet" as const, miktar: 1480, fis: 905, ciro: 29600 * TL, degisim: 1.3 },
  { receteAdi: "Kuru Pasta", ad: "Kuru Pasta", kategori: "Diğer", birim: "kg" as const, miktar: 38, fis: 142, ciro: 11400 * TL, degisim: -0.8 },
  // Reçetesi eşleşmemiş kalan ürünlerin toplamı
  { receteAdi: null, ad: "Diğer ürünler", kategori: "Diğer", birim: "adet" as const, miktar: 0, fis: 0, ciro: 46220 * TL, maliyet: 2537200, degisim: 3.5 },
];

export const ay = {
  etiket: "1–27 Kasım 2026",
  ad: "Kasım",
  ciro: 12640000 * TL,
  kalemler: [
    { id: "hammadde", ad: "Hammadde", tutar: 5182400 * TL, not: null },
    { id: "iscilik", ad: "İşçilik", tutar: 1580000 * TL, not: null },
    { id: "fabrika", ad: "Fabrika giderleri", tutar: 568800 * TL, not: null },
    { id: "sube", ad: "Şube giderleri", tutar: 2780800 * TL, not: "kira, personel, enerji" },
  ],
  subeler: [
    { id: "merkez", ad: "Merkez", ciro: 2038000 * TL, kar: 448360 * TL },
    { id: "carsi", ad: "Çarşı", ciro: 1592000 * TL, kar: 334320 * TL },
    { id: "sahil", ad: "Sahil", ciro: 1453000 * TL, kar: 290600 * TL },
    { id: "universite", ad: "Üniversite", ciro: 1230000 * TL, kar: 233700 * TL },
    { id: "sanayi", ad: "Sanayi", ciro: 1096000 * TL, kar: 67952 * TL },
  ],
  /** Ay içinde satılan miktarlar, reçete adına göre (zarar hesabı için) */
  satilan: { "Kuru Pasta": 1040 } as Record<string, number>,
};

export const eslestirme = {
  toplam: 214,
  eslesen: 187,
  bekleyenler: [
    { kasaAdi: "FISTIKLI BKL KG", tahmin: "Fıstıklı Baklava", tur: "recete" as const },
    { kasaAdi: "CVZ BAKLAVA KG", tahmin: "Cevizli Baklava", tur: "recete" as const },
    { kasaAdi: "KARIŞIK TEPSİ 1KG", tahmin: null, tur: "bilinmiyor" as const },
    { kasaAdi: "POŞET BÜYÜK", tahmin: "Ürettiğin bir ürün değil", tur: "urun-degil" as const },
  ],
};
