import { Aciklama, Cubuk, Dugme, Logo } from "@/components/ui";
import { eslestirme, ornekVeri } from "@/lib/veri";

export const metadata = { title: "Kurulum" };

function Adim({
  no,
  ad,
  alt,
  durum,
}: {
  no: number;
  ad: string;
  alt: string;
  durum: "tamam" | "simdi" | "sonra";
}) {
  return (
    <li
      aria-current={durum === "simdi" ? "step" : undefined}
      className={`flex gap-3 rounded-2xl px-3.5 py-3 ${durum === "simdi" ? "bg-soft" : ""}`}
    >
      {durum === "tamam" ? (
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-mint text-mint-ink">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12l5 5 9-10" />
          </svg>
          <span className="sr-only">Tamamlandı:</span>
        </span>
      ) : (
        <span
          className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
            durum === "simdi" ? "bg-ink text-white" : "border-2 border-[#d9cfc7] text-muted"
          }`}
        >
          {no}
        </span>
      )}
      <span>
        <span className={`block text-[15px] font-bold ${durum === "sonra" ? "text-ink-2" : ""}`}>{ad}</span>
        <span className="block text-sm text-muted">{alt}</span>
      </span>
    </li>
  );
}

export default function Kurulum() {
  const kalan = eslestirme.toplam - eslestirme.eslesen;
  const v = ornekVeri();
  const receteler = v.receteler().filter((r) => !r.ara);

  return (
    <>
      <header className="flex flex-wrap items-center gap-x-7 gap-y-2 border-b border-line px-4 py-3.5 sm:px-9">
        <div className="flex grow flex-wrap items-center gap-x-5 gap-y-1">
          <Logo baglanti={false} />
          <span className="text-[15px] text-muted">Kurulum · 6 adımın 4&apos;üncüsü</span>
        </div>
        <span className="rounded-full bg-sun px-3 py-[5px] text-[13px] font-bold text-[#3d2d00]">
          Örnek ekran
        </span>
      </header>

      <div className="mx-auto flex max-w-[1240px] flex-wrap items-start gap-7 px-4 pt-8 pb-10 sm:px-9">
        <nav aria-label="Kurulum adımları" className="flex-[1_1_260px] lg:max-w-[300px]">
          <ol className="flex flex-col gap-1.5">
            <Adim no={1} ad="Firma bilgileri" alt="Tamam" durum="tamam" />
            <Adim no={2} ad="Kasa programı" alt="Wolvox bağlandı" durum="tamam" />
            <Adim no={3} ad="Şubeler" alt={`${ornekVeri().subeler().length} şube bulundu`} durum="tamam" />
            <Adim no={4} ad="Ürünleri eşleştir" alt={`${kalan} ürün seni bekliyor`} durum="simdi" />
            <Adim no={5} ad="Reçeteler" alt="Excel'den aktar ya da elle gir" durum="sonra" />
            <Adim no={6} ad="İşçilik ve giderler" alt="Kâr-zarar için gerekli" durum="sonra" />
          </ol>
        </nav>

        <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
          <div>
            <h1 className="font-display text-[28px] leading-[1.15] font-extrabold tracking-[-0.02em] sm:text-4xl">
              Kasadaki {eslestirme.toplam} ürünün {eslestirme.eslesen} tanesini biz eşleştirdik
            </h1>
            <p className="mt-2.5 max-w-[720px] text-base leading-normal text-ink-2">
              Geriye {kalan} ürün kaldı. Kasadaki adın hangi reçeteye ait olduğunu seç. Emin değilsen
              atla; sonradan Ayarlar&apos;dan tamamlayabilirsin.
            </p>
            <div
              role="img"
              aria-label={`${eslestirme.toplam} ürünün ${eslestirme.eslesen} tanesi eşleşti`}
              className="mt-[18px] max-w-[720px]"
            >
              <Cubuk kalin oran={eslestirme.eslesen / eslestirme.toplam} renk="bg-c-green" />
            </div>
          </div>

          <ul className="rounded-[22px] border border-line px-6 py-2">
            {eslestirme.bekleyenler.map((b, i) => (
              <li
                key={b.kasaAdi}
                className="flex flex-wrap items-center gap-x-4 gap-y-2.5 border-b border-row py-[18px] last:border-b-0"
              >
                <div className="min-w-0 flex-[1_1_220px]">
                  <div className="text-[13px] text-muted">Kasadaki adı</div>
                  <div className="text-base font-bold">{b.kasaAdi}</div>
                </div>
                <div className="min-w-0 flex-[1_1_240px]">
                  {b.tahmin ? (
                    <>
                      <div className="text-[13px] text-muted">Bizim tahminimiz</div>
                      <div className="text-base font-bold">{b.tahmin}</div>
                    </>
                  ) : (
                    <>
                      <label htmlFor={`es${i}`} className="block text-[13px] text-muted">
                        Tahmin edemedik, sen seç
                      </label>
                      <select
                        id={`es${i}`}
                        defaultValue=""
                        className="mt-1 h-11 w-full rounded-xl border border-[#d9cfc7] bg-white px-3.5 text-[15px]"
                      >
                        <option value="" disabled>
                          Reçete seç
                        </option>
                        {receteler.map((r) => (
                          <option key={r.recete.id}>{r.recete.ad}</option>
                        ))}
                      </select>
                    </>
                  )}
                </div>
                <div className="flex gap-2.5">
                  {b.tahmin ? (
                    <>
                      <Dugme tur="koyu" className="h-11">
                        {b.tur === "urun-degil" ? "Doğru, sayma" : "Doğru"}
                      </Dugme>
                      <Dugme className="h-11 font-semibold">Değiştir</Dugme>
                    </>
                  ) : (
                    <Dugme className="h-11 font-semibold">Şimdilik atla</Dugme>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <p className="text-[15px] text-muted">
            {kalan} üründen ilk {eslestirme.bekleyenler.length} tanesi · kalanlar bunları bitirince gelir
          </p>

          <Aciklama ton="sky" baslik="Neden eşleştiriyoruz?">
            Kasa &ldquo;FISTIKLI BKL KG&rdquo; diye satıyor, reçeten &ldquo;Fıstıklı Baklava&rdquo; diye
            duruyor. İkisini bir kez bağlayınca her sabah satışlar doğru ürüne yazılır ve kârını ürün ürün
            görürsün.
          </Aciklama>
        </main>
      </div>
    </>
  );
}
