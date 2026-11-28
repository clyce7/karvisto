import { describe, expect, it } from "vitest";
import { alanaYaz, degisim, kurusCoz, sayiCoz, tarih, tl, tlTam, yuzde, yuzTlde } from "./bicim";

describe("sayı çözme", () => {
  it.each([
    ["1.450,50", 1450.5],
    ["0,85", 0.85],
    ["12.5", 12.5],
    ["1.450", 1450],
    ["1.234.567", 1234567],
    ["64", 64],
    [" 3,2 ", 3.2],
    ["1.450,50 TL", 1450.5],
  ])("%s -> %s", (girdi, beklenen) => expect(sayiCoz(girdi)).toBe(beklenen));

  it.each(["", "abc", "1,2,3", "-5", "1e5", "12,"])("%s geçersiz", (g) => expect(sayiCoz(g)).toBeNull());

  it("kuruşa çevirir", () => {
    expect(kurusCoz("1.450,50")).toBe(145050);
    expect(kurusCoz("4,2")).toBe(420);
    expect(kurusCoz("29,50")).toBe(2950);
  });
});

describe("yazma", () => {
  it("para", () => {
    expect(tl(201220)).toBe("2.012,20 TL");
    expect(tlTam(48625000)).toBe("486.250 TL");
    expect(yuzTlde(0.5989)).toBe("59,89 TL");
  });
  it("yüzde ve değişim", () => {
    expect(yuzde(59.87)).toBe("%59,9");
    expect(degisim(6.2)).toBe("%6,2 arttı");
    expect(degisim(-14)).toBe("%14,0 düştü");
    expect(degisim(0)).toBe("Değişmedi");
  });
  it("alan ve tarih", () => {
    expect(alanaYaz(145050, true)).toBe("1450,50");
    expect(alanaYaz(0.85)).toBe("0,85");
    expect(alanaYaz(null)).toBe("");
    expect(tarih("2026-11-24")).toBe("24 Kasım");
    expect(tarih(null)).toBe("—");
  });
});
