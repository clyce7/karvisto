# Karvisto

Üretip satan işletmeler (baklavacı, börekçi, pastane, fırın; tek ya da çok şubeli) için
reçete, maliyet, satış ve kâr-zarar uygulaması.

## Durum

**Tur 1 — arayüz iskeleti.** Onaylanan tasarımdaki ekranlar gerçek sayfa olarak çalışıyor,
rakamlar hesap katmanından geliyor, veri şimdilik örnek veri (`src/lib/ornek-veri.ts`).
Giriş, veritabanı ve Wolvox bağlantısı henüz yok.

| Ekran | Adres |
| --- | --- |
| Pano | `/pano` |
| Satışlar | `/satislar` |
| Şubeler | `/subeler` |
| Reçeteler ve reçete detayı | `/receteler`, `/receteler/[id]` |
| Hammaddeler | `/hammaddeler` |
| Kâr-Zarar | `/kar-zarar` |
| Kurulum, ürün eşleştirme adımı (örnek ekran) | `/kurulum` |

## Çalıştırma

```
pnpm install
pnpm dev        # http://localhost:3000
pnpm kontrol    # testler + lint + derleme
```

## Yapı

- `src/lib/hesap.ts` — bütün maliyet ve kâr hesapları. Para kuruş (tam sayı) taşınır,
  ara sonuç yuvarlanmaz. Ekranlar hesap yapmaz.
- `src/lib/hesap.test.ts` — doğrulama örneği: Fıstıklı Baklava 1 tepsi = 2.012,20 TL,
  kg 628,81 TL, dilim 31,44 TL, önerilen tepsi fiyatı 3.660 TL.
- `src/lib/veri.ts` — ekranların veri kapısı. Veritabanına geçerken yalnız burası değişir.
- `src/lib/bicim.ts` — Türkçe para, sayı ve yüzde biçimleri.
- `src/components/ui.tsx` — görünümün ortak parçaları (kutu, kart, hap, düğme, çubuk).
- `docs/ekran/` — her ekranın 1360 ve 390 genişlikte görüntüsü.

## Sıradaki turlar

2. Giriş, firma, şubeler, veritabanı; hammadde ve reçete ekleme/düzenleme
3. Satış veritabanı; Satışlar, Şubeler ve Pano gerçek veriden
4. Kâr-Zarar, işçilik ve giderler
5. Wolvox köprü programı ve ürün eşleştirme
6. Kurulum sihirbazı, yardım notları, yayın
