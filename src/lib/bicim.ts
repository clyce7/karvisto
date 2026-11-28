// Türkçe sayı ve para biçimleri. Para her yerde kuruş (tam sayı) olarak taşınır,
// yalnız ekrana yazarken TL'ye çevrilir.

const tam = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const ikiHane = new Intl.NumberFormat("tr-TR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const birHane = new Intl.NumberFormat("tr-TR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** 201220 -> "2.012,20 TL" */
export function tl(kurus: number): string {
  return `${ikiHane.format(kurus / 100)} TL`;
}

/** 48625000 -> "486.250 TL" (büyük tutarlar, kuruşsuz) */
export function tlTam(kurus: number): string {
  return `${tam.format(Math.round(kurus / 100))} TL`;
}

/** 3412 -> "3.412" */
export function sayi(n: number): string {
  return tam.format(n);
}

/** 0.85 -> "0,85"; 182 -> "182"; gereksiz sıfır yazmaz */
export function miktar(n: number): string {
  return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(n);
}

/** 59.87 -> "%59,9" */
export function yuzde(n: number): string {
  return `%${birHane.format(n)}`;
}

/** Değişimi cümleyle söyler: 6.2 -> "%6,2 arttı", -14 -> "%14,0 düştü" */
export function degisim(n: number): string {
  if (Math.abs(n) < 0.05) return "Değişmedi";
  return `${yuzde(Math.abs(n))} ${n > 0 ? "arttı" : "düştü"}`;
}

/** "100 TL'de 59,90 TL" anlatımı için: oran (0-1+) -> kuruş */
export function yuzTlde(oran: number): string {
  return `${ikiHane.format(oran * 100)} TL`;
}
