// Uçtan uca akış: giriş kodu → firma kurma → hammadde → ara ürün → reçete → fiyat → ayarlar →
// çıkış → ikinci firma (örnek veriyle) ve iki firmanın birbirini görmediği.
//
// Önce:  pnpm db:baslat && pnpm build && pnpm start -p 3111
// Sonra: pnpm test:e2e            (ekran görüntüsü de almak için: EKRAN=1 pnpm test:e2e)
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

process.loadEnvFile(".env.local");
const BASE = process.env.BASE ?? "http://localhost:3111";
const POSTA = process.env.POSTA_URL ?? "http://127.0.0.1:54324";
const EKRAN = process.env.EKRAN === "1";
const damga = Date.now();

let adimSayisi = 0;
const hatalar = [];
function tamam(ne) {
  adimSayisi++;
  console.log(`  ✓ ${ne}`);
}
async function bekle(kosul, ne, sure = 8000) {
  const bas = Date.now();
  let son;
  while (Date.now() - bas < sure) {
    try {
      if (await kosul()) return tamam(ne);
    } catch (e) {
      son = e;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`OLMADI: ${ne}${son ? ` (${son.message})` : ""}`);
}

async function kodAl(eposta) {
  for (let i = 0; i < 50; i++) {
    const liste = await (await fetch(`${POSTA}/api/v1/messages`)).json();
    const m = (liste.messages ?? []).find((x) => (x.To ?? []).some((t) => t.Address === eposta));
    if (m) {
      const ileti = await (await fetch(`${POSTA}/api/v1/message/${m.ID}`)).json();
      const kod = `${ileti.HTML ?? ""} ${ileti.Text ?? ""}`.match(/>\s*(\d{6})\s*</)?.[1];
      if (kod) return kod;
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Giriş kodu e-postası gelmedi: ${eposta}`);
}

const tarayici = await chromium.launch();

async function oturumAc(genislik = 1360) {
  const baglam = await tarayici.newContext({ viewport: { width: genislik, height: 900 }, locale: "tr-TR" });
  const sayfa = await baglam.newPage();
  sayfa.on("dialog", (d) => d.accept());
  sayfa.on("pageerror", (e) => hatalar.push(`sayfa hatası: ${e.message}`));
  sayfa.on("console", (m) => m.type() === "error" && !m.text().includes("Failed to load resource") && hatalar.push(`konsol: ${m.text()}`));
  sayfa.on("response", (r) => r.status() >= 400 && hatalar.push(`${r.status()} ${r.url()} (sayfa: ${sayfa.url()})`));
  return { baglam, sayfa };
}

// Yalnız görünen yazı sayılır: akışla gelen içerik ekrana yerleşmeden önce gizli durur.
const metinVar = (sayfa, yazi) => async () =>
  (await sayfa.getByText(yazi, { exact: false }).filter({ visible: true }).count()) > 0;
const pencere = (sayfa) => sayfa.locator("dialog[open]");

/** Düğmeye bas, açılan pencerede alanları doldur, kaydet ve pencerenin kapanmasını bekle */
async function pencereyle(sayfa, kapsam, dugme, alanlar, kaydet = /^(Kaydet|Ekle)$/) {
  await kapsam.getByRole("button", { name: dugme, exact: true }).first().click();
  const p = pencere(sayfa);
  await p.waitFor();
  for (const [etiket, deger] of Object.entries(alanlar)) {
    const alan = p.getByLabel(etiket);
    if ((await alan.evaluate((e) => e.tagName)) === "SELECT") await alan.selectOption({ label: deger });
    else await alan.fill(deger);
  }
  await p.getByRole("button", { name: kaydet }).click();
  return p;
}
async function pencereKapandi(sayfa) {
  await sayfa.waitForFunction(() => !document.querySelector("dialog[open]"), null, { timeout: 8000 });
}

async function cek(sayfa, ad) {
  if (!EKRAN) return;
  mkdirSync("docs/ekran", { recursive: true });
  await sayfa.evaluate(() => document.fonts.ready);
  await sayfa.screenshot({ path: `docs/ekran/${ad}.png`, fullPage: true });
}

async function girisYap(sayfa, eposta) {
  await sayfa.goto(`${BASE}/pano`);
  await bekle(async () => sayfa.url().endsWith("/giris"), "giriş yapmamış kullanıcı giriş sayfasına yollanır");
  await sayfa.getByLabel("E-posta adresin").fill(eposta);
  await sayfa.getByRole("button", { name: "Kod gönder" }).click();
  await sayfa.getByLabel("6 rakamlı kod").waitFor();
  const kod = await kodAl(eposta);
  const yanlis = kod === "000000" ? "111111" : "000000";
  await sayfa.getByLabel("6 rakamlı kod").fill(yanlis);
  await sayfa.getByRole("button", { name: "Giriş yap" }).click();
  await bekle(metinVar(sayfa, "Kod yanlış ya da süresi dolmuş"), "yanlış kod reddedilir");
  await sayfa.getByLabel("6 rakamlı kod").fill(kod);
  await sayfa.getByRole("button", { name: "Giriş yap" }).click();
  await bekle(async () => sayfa.url().endsWith("/baslangic"), "doğru kodla giriş yapılır, başlangıç sayfası açılır");
}

try {
  // ---------------------------------------------------------------- 1. firma: boş başlangıç
  console.log("\n1. firma: boş başlangıç");
  const { baglam: b1, sayfa: s } = await oturumAc();
  const eposta1 = `usta-${damga}@deneme.test`;
  await girisYap(s, eposta1);
  await cek(s, "tur2-baslangic");

  await s.getByLabel("Firmanın adı").fill("Deneme Fırını");
  await s.getByLabel("Şubelerin").fill("Merkez\nÇarşı");
  await s.getByText("Boş başla").click();
  await s.getByRole("button", { name: "Başla" }).click();
  await bekle(metinVar(s, "Hoş geldin, birlikte kuralım"), "firma açıldı, pano başlangıç adımlarını gösteriyor");
  await cek(s, "tur2-pano-bos");

  // Hammaddeler
  await s.getByRole("link", { name: "Hammaddeler", exact: true }).click();
  await bekle(metinVar(s, "İlk hammaddeni ekle"), "boş hammadde ekranı ne yapılacağını söylüyor");
  const hammaddeler = [
    ["Antep fıstığı", "Kiloyla (kg)", "1.342,59"],
    ["Tereyağı (sade)", "Kiloyla (kg)", "520"],
    ["Un", "Kiloyla (kg)", "24"],
    ["Yumurta", "Taneyle (adet)", "4,20"],
    ["Toz şeker", "Kiloyla (kg)", "38,50"],
    ["Kaymak", "Kiloyla (kg)", ""],
  ];
  for (const [ad, birim, fiyat] of hammaddeler) {
    await pencereyle(s, s, "Yeni hammadde", { "Adı": ad, "Nasıl alıyorsun?": birim, "Fiyatı": fiyat });
    await pencereKapandi(s);
    await s.getByRole("row", { name: new RegExp(ad.replace(/[()]/g, "\\$&")) }).waitFor();
  }
  tamam("6 hammadde eklendi (Türkçe yazılmış fiyatlarla)");
  await bekle(metinVar(s, "Hammaddeler · 6 kalem"), "liste 6 kalem gösteriyor");
  await bekle(metinVar(s, "1.342,59 TL/kg"), "1.342,59 yazılan fiyat doğru okundu");
  await bekle(metinVar(s, "Kaymak için fiyat girilmemiş"), "fiyatı olmayan hammadde için uyarı çıkıyor");

  const p1 = await pencereyle(s, s, "Yeni hammadde", { "Adı": "un", "Nasıl alıyorsun?": "Kiloyla (kg)", "Fiyatı": "10" });
  await p1.getByText("Bu adla bir hammadde zaten var.").waitFor();
  tamam("aynı adla ikinci hammadde eklenemiyor, anlaşılır hata veriyor");
  const p2 = pencere(s);
  await p2.getByLabel("Adı").fill("Tuz");
  await p2.getByLabel("Fiyatı").fill("abc");
  await p2.getByRole("button", { name: "Ekle" }).click();
  await p2.getByText("Fiyatı rakamla yaz").waitFor();
  tamam("rakam olmayan fiyat reddediliyor");
  await p2.getByRole("button", { name: "Vazgeç" }).click();

  const fistik = s.getByRole("row", { name: /Antep fıstığı/ });
  await pencereyle(s, fistik, "Fiyatı değiştir", { "1 kg fiyatı": "1450" });
  await pencereKapandi(s);
  await bekle(async () => (await fistik.innerText()).includes("%8,0 zam"), "fiyat 1.342,59 → 1.450 olunca %8,0 zam görünüyor");
  await bekle(async () => (await fistik.innerText()).includes("önce 1.342,59 TL"), "önceki fiyat saklanıyor");
  await cek(s, "tur2-hammaddeler");

  // Ara ürünler
  async function receteAc(tur, alanlar) {
    await s.goto(`${BASE}/receteler/yeni${tur === "ara" ? "?tur=ara" : ""}`);
    for (const [etiket, deger] of Object.entries(alanlar)) {
      const alan = s.getByLabel(etiket);
      if ((await alan.evaluate((e) => e.tagName)) === "SELECT") await alan.selectOption({ label: deger });
      else await alan.fill(deger);
    }
    if (tur !== "ara" && !EKRAN_ALINDI.yeni) {
      EKRAN_ALINDI.yeni = true;
      await cek(s, "tur2-yeni-recete");
    }
    await s.getByRole("button", { name: "Kaydet ve içeriğini gir" }).click();
    await s.getByRole("heading", { level: 1, name: alanlar["Adı"] }).waitFor();
  }
  const EKRAN_ALINDI = {};
  async function icineEkle(ne, miktar) {
    await pencereyle(s, s, "İçine bir şey ekle", { "Ne ekliyorsun?": ne, "Ne kadar?": miktar });
    await pencereKapandi(s);
  }
  async function sabit(dugme, tutar) {
    await pencereyle(s, s, dugme, { Tutar: tutar });
    await pencereKapandi(s);
  }

  await receteAc("ara", { "Adı": "Baklava hamuru", "Ölçü birimi": "Kiloyla (kg)", "Bir seferde ne kadar çıkıyor?": "10" });
  await icineEkle("Un (kg)", "7");
  await icineEkle("Yumurta (adet)", "10");
  await sabit("İşçilik ekle", "85");
  await bekle(metinVar(s, "29,50 TL"), "ara ürün: Baklava hamuru 1 kg 29,50 TL");

  await receteAc("ara", { "Adı": "Şerbet", "Bir seferde ne yapıyorsun?": "kazan", "Bir seferde ne kadar çıkıyor?": "10" });
  await icineEkle("Toz şeker (kg)", "6");
  await sabit("İşçilik ekle", "69");
  await bekle(metinVar(s, "30,00 TL"), "ara ürün: Şerbet 1 kg 30,00 TL");

  // Asıl reçete: doğrulama örneği
  await receteAc("satis", {
    "Adı": "Fıstıklı Baklava",
    Kategori: "Baklava",
    "Bir seferde ne kadar çıkıyor?": "3,2",
    "Kaç dilim?": "64",
    "Satış fiyatı": "1050",
    Alerjenler: "Gluten, Süt, Sert kabuklu yemiş",
  });
  await bekle(metinVar(s, "Henüz bir şey eklemedin"), "yeni reçete boş açılıyor ve ne yapılacağını söylüyor");
  await icineEkle("Antep fıstığı (kg)", "0,85");
  await icineEkle("Tereyağı (sade) (kg)", "0,9");
  await icineEkle("Baklava hamuru (kg)", "1,6");
  await icineEkle("Şerbet (kg)", "1,57");
  await sabit("İşçilik ekle", "182,40");
  await sabit("Fabrika gideri ekle", "35");
  await bekle(metinVar(s, "2.012,20 TL"), "tepsi maliyeti 2.012,20 TL");
  await bekle(metinVar(s, "628,81 TL"), "kg maliyeti 628,81 TL");
  await bekle(metinVar(s, "31,44 TL"), "dilim maliyeti 31,44 TL");
  await bekle(metinVar(s, "59,89 TL'si maliyet"), "100 TL'de 59,89 TL maliyet");
  await bekle(metinVar(s, "3.660 TL"), "önerilen tepsi fiyatı 3.660 TL");
  await bekle(metinVar(s, "%8,0 zamlandı"), "reçetede zamlanan hammadde işaretli");
  await cek(s, "tur2-recete");

  // Aynı şeyi iki kez eklemek yerine miktar değiştir, sonra geri al
  const fistikSatiri = s.locator("li", { hasText: "Antep fıstığı" });
  await pencereyle(s, fistikSatiri, "Miktarı değiştir", { Miktar: "1" });
  await pencereKapandi(s);
  await bekle(metinVar(s, "2.229,70 TL"), "fıstık 0,85 → 1 kg: tepsi 2.229,70 TL");
  await pencereyle(s, fistikSatiri, "Miktarı değiştir", { Miktar: "0,85" });
  await pencereKapandi(s);
  await bekle(metinVar(s, "2.012,20 TL"), "miktar geri alınınca maliyet 2.012,20 TL'ye dönüyor");

  await s.getByRole("button", { name: /^Fiyatı 1\.143,75 TL yap$/ }).click();
  await bekle(metinVar(s, "Bu ürün hedefte"), "önerilen fiyat tek tıkla uygulandı, ürün hedefe girdi");
  await bekle(metinVar(s, "54,98 TL'si maliyet"), "yeni fiyatla 100 TL'de 54,98 TL maliyet");

  // Döngü: hamurun içine onu kullanan reçete eklenemez (listede çıkmamalı), ara ürün silinemez
  await s.goto(`${BASE}/receteler?sekme=ara`);
  await s.getByRole("link", { name: "Baklava hamuru" }).click();
  await bekle(metinVar(s, "Şu reçetelerde kullanılıyor: Fıstıklı Baklava"), "ara ürün nerede kullanıldığını söylüyor");
  await s.getByRole("button", { name: "Bu reçeteyi sil" }).click();
  await bekle(async () => s.url().includes("/receteler/"), "kullanılan ara ürün silinmiyor");

  // Reçeteler listesi ve pano
  await s.goto(`${BASE}/receteler`);
  await bekle(metinVar(s, "1 ürünün hepsi hedefte"), "reçeteler listesi durumu başlıkta söylüyor");
  await cek(s, "tur2-receteler");
  await s.goto(`${BASE}/pano`);
  await bekle(metinVar(s, "Antep fıstığı %8,0 zamlandı"), "panoda zam uyarısı var");
  await bekle(metinVar(s, "tepsi başı 91,30 TL kaybediyorsun"), "zam uyarısı tepsi başı 91,30 TL kaybı gösteriyor");
  await cek(s, "tur2-pano");

  // Satış ekranları
  await s.goto(`${BASE}/satislar`);
  await bekle(metinVar(s, "Satış verisi henüz bağlı değil"), "satış verisi olmayan firmada satışlar ekranı durumu açıklıyor");

  // Ayarlar
  await s.goto(`${BASE}/ayarlar`);
  await s.getByLabel("Maliyet hedefin").fill("50");
  await s.getByRole("button", { name: "Kaydet", exact: true }).click();
  await bekle(metinVar(s, "Kaydedildi."), "maliyet hedefi 50 TL olarak kaydedildi");
  await pencereyle(s, s, "Şube ekle", { "Şubenin adı": "Sahil" });
  await pencereKapandi(s);
  await bekle(metinVar(s, "Şubeler · 3"), "şube eklendi");
  const p3 = await pencereyle(s, s, "Şube ekle", { "Şubenin adı": "sahil" });
  await p3.getByText("Bu adla bir şube zaten var.").waitFor();
  await p3.getByRole("button", { name: "Vazgeç" }).click();
  tamam("aynı adla ikinci şube eklenemiyor");
  await s.locator("li", { hasText: "Sahil" }).getByRole("button", { name: "Sil" }).click();
  await bekle(metinVar(s, "Şubeler · 2"), "şube silindi");
  await cek(s, "tur2-ayarlar");
  await s.goto(`${BASE}/receteler`);
  await bekle(metinVar(s, "1 üründen 1 tanesi ilgi bekliyor"), "hedef 50 TL olunca aynı ürün hedefin üstüne çıktı");

  // Telefon genişliği
  await s.setViewportSize({ width: 390, height: 844 });
  for (const yol of ["pano", "hammaddeler", "receteler", "ayarlar"]) {
    await s.goto(`${BASE}/${yol}`);
    await s.locator("h1").waitFor();
    const tasma = await s.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (tasma > 0) throw new Error(`OLMADI: telefonda /${yol} yatay taşıyor (${tasma}px)`);
  }
  tamam("telefon genişliğinde yatay taşma yok");
  await s.goto(`${BASE}/receteler`);
  await s.getByRole("link", { name: "Fıstıklı Baklava" }).click();
  await s.getByRole("heading", { level: 1, name: "Fıstıklı Baklava" }).waitFor();
  const receteTasma = await s.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (receteTasma > 0) throw new Error(`OLMADI: telefonda reçete sayfası yatay taşıyor (${receteTasma}px)`);
  tamam("telefonda reçete sayfası taşmıyor");
  await cek(s, "tur2-recete-telefon");
  await s.setViewportSize({ width: 1360, height: 900 });

  // Çıkış
  await s.getByRole("button", { name: "Çıkış" }).click();
  await bekle(async () => s.url().endsWith("/giris"), "çıkış yapıldı");
  await s.goto(`${BASE}/hammaddeler`);
  await bekle(async () => s.url().endsWith("/giris"), "çıkıştan sonra ekranlar açılmıyor");
  await b1.close();

  // ---------------------------------------------------------------- 2. firma: örnek veriyle
  console.log("\n2. firma: örnek verilerle");
  const { baglam: b2, sayfa: t } = await oturumAc();
  await girisYap(t, `patron-${damga}@deneme.test`);
  await t.getByLabel("Firmanın adı").fill("Örnek Baklavacı");
  await t.getByRole("button", { name: "Başla" }).click();
  await bekle(metinVar(t, "Dün 486.250 TL sattın"), "örnek firma açıldı, pano örnek satışları gösteriyor");
  await bekle(metinVar(t, "203.250 TL"), "brüt kâr reçete maliyetlerinden hesaplanıyor (203.250 TL)");
  await bekle(metinVar(t, "Örnek veri"), "örnek veri olduğu üstte yazıyor");
  await cek(t, "tur2-ornek-pano");

  await t.goto(`${BASE}/receteler`);
  await bekle(metinVar(t, "6 üründen 4 tanesi ilgi bekliyor"), "örnek reçeteler yüklendi");
  await bekle(async () => (await t.getByText("Deneme Fırını").count()) === 0, "başka firmanın adı görünmüyor");
  await t.getByRole("link", { name: "Fıstıklı Baklava" }).click();
  await bekle(metinVar(t, "2.012,20 TL"), "örnek Fıstıklı Baklava 2.012,20 TL");
  await bekle(metinVar(t, "76.656 TL kazandın"), "reçete sayfası dünkü kazancı gösteriyor");

  await t.goto(`${BASE}/hammaddeler`);
  await bekle(metinVar(t, "Hammaddeler · 10 kalem"), "örnek hammaddeler yüklendi (ilk firmanın 6 kalemi karışmadı)");
  // Fiyat değişince pano da değişmeli
  const tereyagi = t.getByRole("row", { name: /Tereyağı/ });
  await pencereyle(t, tereyagi, "Fiyatı değiştir", { "1 kg fiyatı": "572" });
  await pencereKapandi(t);
  await bekle(async () => (await tereyagi.innerText()).includes("%10,0 zam"), "tereyağı %10 zamlandı");
  await t.goto(`${BASE}/pano`);
  await bekle(async () => (await t.getByText("203.250 TL").count()) === 0, "hammadde zammı panodaki kârı düşürdü");

  for (const [yol, yazi] of [
    ["satislar", "Dün 3.412 fiş kesildi"],
    ["subeler", "11 şubeden 10 tanesi dün büyüdü"],
    ["kar-zarar", "Bu ay 2.528.000 TL kâr ettin"],
    ["ayarlar", "Şubeler · 11"],
  ]) {
    await t.goto(`${BASE}/${yol}`);
    await bekle(metinVar(t, yazi), `/${yol}: ${yazi}`);
  }
  await b2.close();

  if (hatalar.length > 0) throw new Error(`Tarayıcı hataları:\n  ${hatalar.join("\n  ")}`);
  console.log(`\nHEPSİ GEÇTİ: ${adimSayisi} kontrol`);
} catch (e) {
  console.error(`\n${e.message}`);
  if (hatalar.length > 0) console.error(`Tarayıcı hataları:\n  ${hatalar.join("\n  ")}`);
  process.exitCode = 1;
} finally {
  await tarayici.close();
}
