# Karvisto

Üretip satan işletmeler (baklavacı, börekçi, pastane, fırın; tek ya da çok şubeli) için
reçete, maliyet, satış ve kâr-zarar uygulaması.

## Durum

**Tur 2 — giriş, firma, veritabanı, hammadde ve reçete yönetimi.**

Çalışan:

- E-postaya gelen 6 rakamlı kodla giriş (şifre yok)
- İlk girişte firma ve şubelerin kurulması; "örnek verilerle dene" ya da "boş başla"
- Hammaddeler: ekleme, fiyat değiştirme (zam yüzdesi ve önceki fiyat saklanır), ad değiştirme, silme
- Reçeteler ve ara ürünler: ekleme, içerik (hammadde, ara ürün, işçilik, fabrika gideri),
  miktar değiştirme, maliyet, 100 TL'de maliyet, önerilen fiyat ve tek tıkla uygulama
- Ayarlar: firma adı, maliyet hedefi, fiyat yuvarlama, şubeler
- Her firma yalnız kendi verisini görür (veritabanında satır güvenliği)

Henüz örnek veriyle çalışan (satış veritabanı Tur 3'te):

- Pano, Satışlar, Şubeler ve Kâr-Zarar yalnız "örnek verilerle" açılan firmada dolu görünür;
  rakamlar `src/lib/ornek-veri.ts` içindeki kurgusal satışlardır, maliyetler ise firmanın
  gerçek reçetelerinden hesaplanır. Boş başlayan firmada bu ekranlar durumu açıklar.
- `/kurulum` Wolvox ürün eşleştirme adımının örnek ekranıdır; düğmeleri çalışmaz.

## Çalıştırma

Gerekenler: Node 22, pnpm, Docker (yerel veritabanı için).

```
pnpm install
pnpm db:baslat                 # yerel Supabase (veritabanı, giriş, e-posta kutusu)
npx supabase status -o env     # API_URL, PUBLISHABLE_KEY, SECRET_KEY değerlerini verir
cp .env.example .env.local     # ve değerleri içine yaz
pnpm dev                       # http://localhost:3000
```

Giriş kodu e-postası yerelde gerçek adrese gitmez; http://127.0.0.1:54324 adresindeki
e-posta kutusuna düşer.

## Kontroller

```
pnpm test        # hesap ve biçim testleri
pnpm test:db     # veritabanı güvenlik testleri (yerel veritabanı açık olmalı)
pnpm lint
pnpm build
pnpm start -p 3111 &  pnpm test:e2e     # tarayıcıda uçtan uca akış (EKRAN=1 ile görüntü alır)
```

## Yapı

- `src/lib/hesap.ts` — bütün maliyet ve kâr hesapları. Para kuruş (tam sayı) taşınır,
  ara sonuç yuvarlanmaz. Ekranlar hesap yapmaz.
- `src/lib/veri.ts` — reçete ve hammaddelerden ekranların okuduğu hesaplanmış veriler.
- `src/lib/oturum.ts` — giriş yapan kullanıcı, firması ve firmanın verisi.
- `src/lib/eylemler.ts` — bütün kayıt işlemleri (sunucu eylemleri) ve doğrulamaları.
- `src/lib/bicim.ts` — Türkçe para, sayı, yüzde biçimleri ve yazılan sayıyı çözme.
- `src/components/ui.tsx`, `src/components/form.tsx` — görünümün ortak parçaları.
- `supabase/migrations/` — veritabanı şeması, yetkiler ve satır güvenliği.
- `test/db/` — bir firmanın başka firmanın verisine ulaşamadığını kanıtlayan testler.
- `test/e2e/akis.mjs` — gerçek tarayıcıda baştan sona kullanıcı akışı.
- `docs/ekran/` — ekran görüntüleri (`tur2-*` bu turun, diğerleri Tur 1'in).

## Sıradaki turlar

3. Satış veritabanı; Satışlar, Şubeler ve Pano gerçek veriden; Excel ile satış aktarma
4. Kâr-Zarar, işçilik ve giderler
5. Wolvox köprü programı ve ürün eşleştirme
6. Kurulum sihirbazı, yardım notları, yayın
