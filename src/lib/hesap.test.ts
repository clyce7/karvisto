import { describe, expect, it } from "vitest";
import {
  type HamRecete,
  durumBul,
  onerilenPartiFiyati,
  receteDurumu,
  receteleriCoz,
  zamEtkisi,
} from "./hesap";
import { hammaddeler, receteler } from "./ornek-veri";
import { ornekVeri } from "./veri";

const kurus = (n: number) => Math.round(n);
const v = ornekVeri();
const bul = (id: string) => v.cozulmus.get(id)!.recete;
const receteMaliyeti = (r: { id: string }) => v.cozulmus.get(r.id)!.maliyet;
const { ayOzeti, gunOzeti, subeleriGetir, zamUyarisi } = {
  ayOzeti: () => v.ayOzeti(),
  gunOzeti: () => v.gunOzeti(),
  subeleriGetir: () => v.subeler(),
  zamUyarisi: () => v.zamUyarisi(),
};

describe("Fıstıklı Baklava doğrulama örneği", () => {
  const m = receteMaliyeti(bul("fistikli-baklava"));

  it("tepsi 2.012,20 TL", () => expect(kurus(m.parti)).toBe(201220));
  it("kg 628,81 TL", () => expect(kurus(m.birim)).toBe(62881));
  it("dilim 31,44 TL", () => expect(kurus(m.dilim!)).toBe(3144));
  it("100 TL'de 59,9 TL maliyet", () => expect((m.oran * 100).toFixed(1)).toBe("59.9"));
  it("hedef %55 ile önerilen tepsi fiyatı 3.660 TL", () =>
    expect(onerilenPartiFiyati(m.parti, 0.55, 1000)).toBe(366000));
  it("paylar toplamı 1", () =>
    expect(m.satirlar.reduce((t, s) => t + s.pay, 0)).toBeCloseTo(1, 10));
  it("fıstığın payı %61,3", () =>
    expect((m.satirlar.find((s) => s.bilesen.hammaddeId === "fistik")!.pay * 100).toFixed(1)).toBe("61.3"));
});

describe("diğer reçeteler", () => {
  it.each([
    ["cevizli-baklava", 49200],
    ["su-boregi", 23600],
    ["simit", 640],
    ["pogaca", 910],
    ["kuru-pasta", 31800],
  ])("%s birim maliyeti", (id, beklenen) => {
    expect(kurus(receteMaliyeti(bul(id)).birim)).toBe(beklenen);
  });

  it("durumlar", () => {
    expect(receteDurumu(0.5, 0.55)).toBe("hedefte");
    expect(receteDurumu(0.55, 0.55)).toBe("hedefte");
    expect(receteDurumu(0.599, 0.55)).toBe("ustunde");
    expect(receteDurumu(1.06, 0.55)).toBe("zarar");
  });
});

describe("zam", () => {
  it("fıstık 1.342,59 -> 1.450 tepsi başı 91,30 TL", () =>
    expect(kurus(zamEtkisi(bul("fistikli-baklava"), "fistik", 134259))).toBe(9130));
  it("panodaki uyarı en çok kaybettiren zammı seçer", () => {
    const u = zamUyarisi()!;
    expect(u.hammadde).toBe("Antep fıstığı");
    expect(u.recete.recete.id).toBe("fistikli-baklava");
  });
});

describe("özetler", () => {
  it("gün: ciro 486.250 TL, 3.412 fiş, sepet 142,51 TL", () => {
    const g = gunOzeti();
    expect(g.ciro).toBe(48625000);
    expect(g.fis).toBe(3412);
    expect(kurus(g.sepet)).toBe(14251);
  });
  it("şube ciroları günün cirosuna eşit", () =>
    expect(subeleriGetir().reduce((t, s) => t + s.ciro, 0)).toBe(gunOzeti().ciro));
  it("ay: kâr 2.528.000 TL, 100 TL'de 20 TL", () => {
    const a = ayOzeti();
    expect(a.kar).toBe(252800000);
    expect(a.karOrani).toBeCloseTo(0.2, 10);
  });
});

describe("yuvarlama", () => {
  it("tam adımda yukarı kaymaz", () => expect(onerilenPartiFiyati(55000, 0.55, 1000)).toBe(100000));
});

describe("ara ürünler", () => {
  it("hamur kg 29,50 TL, şerbet kg 30,00 TL", () => {
    expect(kurus(receteMaliyeti(bul("baklava-hamuru")).birim)).toBe(2950);
    expect(kurus(receteMaliyeti(bul("serbet")).birim)).toBe(3000);
  });

  it("ara ürünün hammaddesi zamlanınca onu kullanan reçete de pahalanır", () => {
    const zamli = hammaddeler.map((h) => (h.id === "un" ? { ...h, fiyat: 4800 } : h));
    const yeni = receteleriCoz(receteler, zamli).get("fistikli-baklava")!;
    // hamur: 7 kg un × 24 TL fark = 168 TL / 10 kg = 16,80 TL/kg; tepside 1,6 kg = 26,88 TL
    expect(kurus(yeni.maliyet.parti)).toBe(201220 + 2688);
  });

  it("fiyatı eksik hammadde iç içe ara üründen de bildirilir", () => {
    const eksik = hammaddeler.map((h) => (h.id === "seker" ? { ...h, fiyat: null } : h));
    const c = receteleriCoz(receteler, eksik).get("fistikli-baklava")!;
    expect(c.eksikler).toEqual(["Toz şeker"]);
    expect(durumBul(c, 0.55)).toBe("fiyat-eksik");
  });

  it("döngü sonsuza girmez", () => {
    const a: HamRecete = { ...receteler[0], id: "a", bilesenler: [{ id: "x", tur: "ara", hammaddeId: null, araReceteId: "b", miktar: 1, tutar: null }] };
    const b: HamRecete = { ...receteler[0], id: "b", bilesenler: [{ id: "y", tur: "ara", hammaddeId: null, araReceteId: "a", miktar: 1, tutar: null }] };
    expect(receteleriCoz([a, b], hammaddeler).size).toBe(2);
  });

  it("durumlar: boş reçete ve satış fiyatı olmayan", () => {
    const bos: HamRecete = { ...receteler[2], id: "bos", bilesenler: [] };
    const satissiz: HamRecete = { ...receteler[2], id: "s", satisFiyati: null };
    const m = receteleriCoz([...receteler, bos, satissiz], hammaddeler);
    expect(durumBul(m.get("bos")!, 0.55)).toBe("bos");
    expect(durumBul(m.get("s")!, 0.55)).toBe("satis-yok");
  });
});
