# Karvisto — çalışma kuralları

@AGENTS.md

- Dil: arayüz, kod içi adlar ve yorumlar Türkçe. Kullanıcıya görünen cümlelerde sayıya ya da
  özel ada Türkçe ek getirme ("10'u", "Simit'te" gibi); cümleyi eke gerek kalmayacak şekilde kur.
- Hesap: maliyet ve kâr hesapları yalnız `src/lib/hesap.ts` içindedir, para kuruş (tam sayı)
  taşınır, ara sonuç yuvarlanmaz. Ekranlar hesap yapmaz. Hesap değişirse testi de değişir.
- Doğrulama örneği bozulmaz: Fıstıklı Baklava 1 tepsi = 2.012,20 TL, kg 628,81, dilim 31,44,
  hedef 55 TL ile önerilen 3.660 TL.
- Veritabanı: her tablo `firma_id` taşır ve RLS açıktır. Yeni tablo eklerken politika, yetki
  (grant) ve `test/db` altında başka firmanın göremediğini kanıtlayan test birlikte yazılır.
- Veri silen komutlardan (`supabase db reset`, tablo boşaltma) önce kullanıcıya sor.
- Bitirmeden önce: `pnpm test`, `pnpm test:db`, `pnpm lint`, `pnpm build`, `pnpm test:e2e`.
  Çalıştırılmayan kontrol "geçti" diye yazılmaz.
- Onaysız `main`'e birleştirme yapma; iş bir dalda biter, kullanıcı onaylayınca birleşir.
