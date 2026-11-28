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

/**
 * Kullanıcının yazdığı sayıyı çözer: "1.450,50" -> 1450.5, "0,85" -> 0.85, "12.5" -> 12.5,
 * "1.450" -> 1450. Geçersizse null.
 */
export function sayiCoz(girdi: unknown): number | null {
  if (typeof girdi !== "string") return null;
  let s = girdi.replace(/\s|TL|tl|₺/g, "");
  if (s === "") return null;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** "1.450,50" -> 145050 kuruş */
export function kurusCoz(girdi: unknown): number | null {
  const n = sayiCoz(girdi);
  return n === null ? null : Math.round(n * 100);
}

/** Forma geri yazmak için: 145050 -> "1450,50"; 0.85 -> "0,85" */
export function alanaYaz(n: number | null | undefined, kurus = false): string {
  if (n === null || n === undefined) return "";
  const x = kurus ? n / 100 : n;
  return (kurus ? x.toFixed(2) : String(x)).replace(".", ",");
}

/** "2026-11-24" -> "24 Kasım" */
export function tarih(iso: string | null): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}
