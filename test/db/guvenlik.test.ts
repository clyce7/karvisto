// Veritabanı kuralları: bir firma başka firmanın verisini göremez/değiştiremez,
// fiyat geçmişi tutulur, bozuk bileşen ve döngü reddedilir.
// Çalıştırmak için yerel veritabanı açık olmalı: pnpm db:baslat && pnpm test:db
import { type SupabaseClient, createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

process.loadEnvFile(".env.local");
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const ACIK = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const GIZLI = process.env.SUPABASE_SECRET_KEY!;

const yonetim = createClient(URL, GIZLI, { auth: { persistSession: false } });
const kimlikler: string[] = [];

async function kullaniciAc(ad: string): Promise<SupabaseClient> {
  const email = `${ad}-${Date.now()}-${Math.round(Math.random() * 1e6)}@test.local`;
  const password = "Test-parola-123!";
  const { data, error } = await yonetim.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  kimlikler.push(data.user.id);
  const sb = createClient(URL, ACIK, { auth: { persistSession: false } });
  const giris = await sb.auth.signInWithPassword({ email, password });
  if (giris.error) throw giris.error;
  return sb;
}

let a: SupabaseClient, b: SupabaseClient, anonim: SupabaseClient;
let firmaA: string, firmaB: string;
let unA: string, unB: string, receteA: string, receteB: string;

beforeAll(async () => {
  a = await kullaniciAc("a");
  b = await kullaniciAc("b");
  anonim = createClient(URL, ACIK, { auth: { persistSession: false } });

  const ra = await a.rpc("firma_olustur", { p_ad: "A Fırın", p_subeler: ["Merkez", "Çarşı", " "], p_ornek: false });
  const rb = await b.rpc("firma_olustur", { p_ad: "B Fırın", p_subeler: [], p_ornek: false });
  expect(ra.error).toBeNull();
  expect(rb.error).toBeNull();
  firmaA = ra.data;
  firmaB = rb.data;

  const ha = await a.from("hammadde").insert({ firma_id: firmaA, ad: "Un", birim: "kg" }).select("id").single();
  const hb = await b.from("hammadde").insert({ firma_id: firmaB, ad: "Un", birim: "kg" }).select("id").single();
  expect(ha.error).toBeNull();
  expect(hb.error).toBeNull();
  unA = ha.data!.id;
  unB = hb.data!.id;

  const rca = await a.from("recete").insert({ firma_id: firmaA, ad: "Simit", verim: 100, birim: "adet" }).select("id").single();
  const rcb = await b.from("recete").insert({ firma_id: firmaB, ad: "Simit", verim: 100, birim: "adet" }).select("id").single();
  expect(rca.error).toBeNull();
  expect(rcb.error).toBeNull();
  receteA = rca.data!.id;
  receteB = rcb.data!.id;
});

afterAll(async () => {
  for (const f of [firmaA, firmaB]) if (f) await yonetim.from("firma").delete().eq("id", f);
  for (const id of kimlikler) await yonetim.auth.admin.deleteUser(id);
});

describe("firma kurulumu", () => {
  it("şubeler yazılır, boş satır atlanır", async () => {
    const { data } = await a.from("sube").select("ad").order("sira");
    expect(data!.map((s) => s.ad)).toEqual(["Merkez", "Çarşı"]);
  });
  it("aynı kullanıcı ikinci firmayı açamaz", async () => {
    const { error } = await a.rpc("firma_olustur", { p_ad: "İkinci", p_subeler: [], p_ornek: false });
    expect(error?.message).toContain("zaten bir firması var");
  });
  it("giriş yapmamış biri firma açamaz", async () => {
    const { error } = await anonim.rpc("firma_olustur", { p_ad: "X", p_subeler: [], p_ornek: false });
    expect(error).not.toBeNull();
  });
  it("gizli şemadaki fonksiyon dışarıdan çağrılamaz", async () => {
    const { error } = await a.schema("ozel" as never).rpc("firma_olustur", { p_ad: "X", p_subeler: [], p_ornek: false });
    expect(error).not.toBeNull();
  });
});

describe("firmalar birbirini göremez", () => {
  it.each(["firma", "firma_uyesi", "sube", "hammadde", "recete"])("%s: yalnız kendi satırları", async (tablo) => {
    const kolon = tablo === "firma" ? "id" : "firma_id";
    const { data, error } = await a.from(tablo).select(kolon);
    expect(error).toBeNull();
    expect(data!.length).toBeGreaterThan(0);
    expect(new Set(data!.map((s) => (s as unknown as Record<string, string>)[kolon]))).toEqual(new Set([firmaA]));
  });

  it("giriş yapmamış biri hiçbir şey okuyamaz", async () => {
    for (const tablo of ["firma", "firma_uyesi", "sube", "hammadde", "hammadde_fiyat", "recete", "recete_bilesen"]) {
      const { data, error } = await anonim.from(tablo).select("*");
      expect(error !== null || data!.length === 0, tablo).toBe(true);
    }
  });

  it("başka firmanın hammaddesi güncellenemez ve silinemez", async () => {
    const g = await a.from("hammadde").update({ ad: "Çalındı" }).eq("id", unB).select("id");
    expect(g.data ?? []).toHaveLength(0);
    const s = await a.from("hammadde").delete().eq("id", unB).select("id");
    expect(s.data ?? []).toHaveLength(0);
    const { data } = await b.from("hammadde").select("ad").eq("id", unB).single();
    expect(data!.ad).toBe("Un");
  });

  it("başka firmaya satır eklenemez", async () => {
    const { error } = await a.from("hammadde").insert({ firma_id: firmaB, ad: "Sızma", birim: "kg" });
    expect(error?.code).toBe("42501");
  });

  it("başka firmanın hammaddesi reçeteye bileşen yapılamaz", async () => {
    const { error } = await a
      .from("recete_bilesen")
      .insert({ firma_id: firmaA, recete_id: receteA, tur: "hammadde", hammadde_id: unB, miktar: 1 });
    expect(error?.code).toBe("23503");
  });

  it("başka firmanın reçetesine bileşen eklenemez", async () => {
    const { error } = await a
      .from("recete_bilesen")
      .insert({ firma_id: firmaA, recete_id: receteB, tur: "hammadde", hammadde_id: unA, miktar: 1 });
    expect(error?.code).toBe("23503");
  });

  it("başka firmanın hammaddesine fiyat girilemez", async () => {
    const { error } = await a.rpc("fiyat_gir", { p_hammadde: unB, p_fiyat: 100 });
    expect(error?.message).toContain("bulunamadı");
  });

  it("firma ayarı başka firmada değiştirilemez; örnek işareti hiç değiştirilemez", async () => {
    const g = await a.from("firma").update({ ad: "Ele geçti" }).eq("id", firmaB).select("id");
    expect(g.data ?? []).toHaveLength(0);
    const o = await a.from("firma").update({ ornek: true }).eq("id", firmaA);
    expect(o.error?.code).toBe("42501");
  });

  it("üyelik elle eklenemez", async () => {
    const { data: ben } = await a.auth.getUser();
    const { error } = await a.from("firma_uyesi").insert({ firma_id: firmaB, kullanici_id: ben.user!.id });
    expect(error?.code).toBe("42501");
  });
});

describe("fiyat girişi", () => {
  it("yeni fiyat yazılır, eskisi önceki fiyat olur, geçmişe eklenir", async () => {
    expect((await a.rpc("fiyat_gir", { p_hammadde: unA, p_fiyat: 2350 })).error).toBeNull();
    expect((await a.rpc("fiyat_gir", { p_hammadde: unA, p_fiyat: 2400 })).error).toBeNull();
    const { data } = await a.from("hammadde").select("fiyat, onceki_fiyat, fiyat_tarihi").eq("id", unA).single();
    expect(Number(data!.fiyat)).toBe(2400);
    expect(Number(data!.onceki_fiyat)).toBe(2350);
    expect(data!.fiyat_tarihi).not.toBeNull();
    const { data: gecmis } = await a.from("hammadde_fiyat").select("fiyat").eq("hammadde_id", unA).order("id");
    expect(gecmis!.map((g) => Number(g.fiyat))).toEqual([2350, 2400]);
  });
  it("aynı fiyat yeniden girilince önceki fiyat bozulmaz", async () => {
    await a.rpc("fiyat_gir", { p_hammadde: unA, p_fiyat: 2400 });
    const { data } = await a.from("hammadde").select("onceki_fiyat").eq("id", unA).single();
    expect(Number(data!.onceki_fiyat)).toBe(2350);
  });
  it("sıfır ve eksi fiyat reddedilir", async () => {
    expect((await a.rpc("fiyat_gir", { p_hammadde: unA, p_fiyat: 0 })).error).not.toBeNull();
    expect((await a.rpc("fiyat_gir", { p_hammadde: unA, p_fiyat: -5 })).error).not.toBeNull();
  });
});

describe("reçete kuralları", () => {
  it("aynı adla ikinci hammadde ve reçete açılamaz (büyük-küçük harf fark etmez)", async () => {
    expect((await a.from("hammadde").insert({ firma_id: firmaA, ad: "un", birim: "kg" })).error?.code).toBe("23505");
    expect((await a.from("recete").insert({ firma_id: firmaA, ad: "SIMIT", verim: 1, birim: "kg" })).error?.code).toBe("23505");
    expect((await a.from("recete").insert({ firma_id: firmaA, ad: "Açma", verim: 1, birim: "kg" })).error).toBeNull();
  });

  it("bozuk bileşen reddedilir", async () => {
    const temel = { firma_id: firmaA, recete_id: receteA };
    const denemeler: Record<string, unknown>[] = [
      { ...temel, tur: "hammadde", hammadde_id: unA, miktar: 0 },
      { ...temel, tur: "hammadde", miktar: 1 },
      { ...temel, tur: "iscilik", tutar: -1 },
      { ...temel, tur: "iscilik", tutar: 100, miktar: 2 },
      { ...temel, tur: "ara", ara_recete_id: receteA, miktar: 1 },
    ];
    for (const d of denemeler) expect((await a.from("recete_bilesen").insert(d)).error?.code, JSON.stringify(d)).toBe("23514");
  });

  it("işçilik satırı bir reçetede bir tane olur", async () => {
    const satir = { firma_id: firmaA, recete_id: receteA, tur: "iscilik", tutar: 15000 };
    expect((await a.from("recete_bilesen").insert(satir)).error).toBeNull();
    expect((await a.from("recete_bilesen").insert(satir)).error?.code).toBe("23505");
  });

  it("kullanılan hammadde silinemez, reçete silinince bileşenleri de gider", async () => {
    const ek = await a
      .from("recete_bilesen")
      .insert({ firma_id: firmaA, recete_id: receteA, tur: "hammadde", hammadde_id: unA, miktar: 8 });
    expect(ek.error).toBeNull();
    expect((await a.from("hammadde").delete().eq("id", unA)).error?.code).toBe("23503");
    expect((await a.from("recete").delete().eq("id", receteA)).error).toBeNull();
    const { data } = await a.from("recete_bilesen").select("id").eq("recete_id", receteA);
    expect(data).toHaveLength(0);
    expect((await a.from("hammadde").delete().eq("id", unA)).error).toBeNull();
  });

  it("ara ürünler döngü kuramaz", async () => {
    const ekle = async (ad: string) =>
      (await a.from("recete").insert({ firma_id: firmaA, ad, verim: 10, birim: "kg", ara: true }).select("id").single()).data!.id;
    const [x, y, z] = [await ekle("X"), await ekle("Y"), await ekle("Z")];
    const bagla = (ust: string, alt: string) =>
      a.from("recete_bilesen").insert({ firma_id: firmaA, recete_id: ust, tur: "ara", ara_recete_id: alt, miktar: 1 });
    expect((await bagla(x, y)).error).toBeNull();
    expect((await bagla(y, z)).error).toBeNull();
    const dongu = await bagla(z, x);
    expect(dongu.error?.message).toContain("zaten içeriyor");
    expect((await a.from("recete").delete().eq("id", y)).error?.code).toBe("23503");
  });
});
