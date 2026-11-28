import { Form, OnayliDugme, Pencere } from "@/components/form";
import { Aciklama, Alan, Kart, KartBasligi, SayfaBasi, Secenek } from "@/components/ui";
import { alanaYaz } from "@/lib/bicim";
import { firmaGuncelle, subeAdi, subeEkle, subeSil } from "@/lib/eylemler";
import { oturum } from "@/lib/oturum";

export const metadata = { title: "Ayarlar" };

export default async function Ayarlar() {
  const { sb, firma, eposta } = await oturum();
  const { data: subeler } = await sb.from("sube").select("id, ad").order("sira").order("ad");

  return (
    <>
      <SayfaBasi ust={`Ayarlar · ${eposta}`} baslik={firma.ad} />

      <div className="flex flex-wrap items-start gap-[18px]">
        <Kart className="min-w-0 flex-[1_1_420px]">
          <KartBasligi>Firma ve hedef</KartBasligi>
          <div className="mt-4">
            <Form eylem={firmaGuncelle} tamamYazi="Kaydedildi.">
              <Alan etiket="Firmanın adı" ad="ad" required maxLength={120} defaultValue={firma.ad} />
              <Alan
                etiket="Maliyet hedefin"
                ad="hedef"
                son="TL"
                required
                inputMode="decimal"
                defaultValue={alanaYaz(Math.round(firma.hedefOran * 1000) / 10)}
                ipucu="100 TL'lik satışta en çok kaç lira maliyet olsun? Çoğu işletme 50 ile 60 arasında tutar. Önerilen fiyatlar buna göre hesaplanır."
              />
              <Secenek
                etiket="Önerilen fiyat nasıl yuvarlansın?"
                ad="adim"
                defaultValue={firma.fiyatAdimi}
                ipucu="Bir partinin (tepsinin) önerilen fiyatı bu adıma göre yukarı yuvarlanır."
              >
                <option value={100}>1 TL&apos;ye</option>
                <option value={500}>5 TL&apos;ye</option>
                <option value={1000}>10 TL&apos;ye</option>
              </Secenek>
            </Form>
          </div>
        </Kart>

        <Kart className="min-w-0 flex-[1_1_420px]">
          <KartBasligi
            sag={
              <Pencere dugmeYazi="Şube ekle" dugmeSinif="h-11" baslik="Yeni şube" eylem={subeEkle} kaydet="Ekle">
                <Alan etiket="Şubenin adı" ad="ad" required maxLength={80} placeholder="Örnek: Çarşı" />
              </Pencere>
            }
          >
            Şubeler · {subeler?.length ?? 0}
          </KartBasligi>
          <ul className="mt-2 flex flex-col">
            {(subeler ?? []).map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-3 border-b border-row py-3 last:border-b-0">
                <span className="grow text-base font-bold">{s.ad}</span>
                <Pencere dugmeYazi="Adını değiştir" dugmeTur="yazi" baslik="Şube adı" eylem={subeAdi}>
                  <input type="hidden" name="id" value={s.id} />
                  <Alan etiket="Şubenin adı" ad="ad" required maxLength={80} defaultValue={s.ad} />
                </Pencere>
                <OnayliDugme eylem={subeSil} alanlar={{ id: s.id }} soru={`${s.ad} şubesi silinsin mi?`}>
                  Sil
                </OnayliDugme>
              </li>
            ))}
            {(subeler ?? []).length === 0 && <li className="py-3 text-[15px] text-ink-2">Henüz şube yok.</li>}
          </ul>
        </Kart>
      </div>

      <Aciklama baslik="Şubeler ne işe yarıyor?">
        Kasa programı bağlanınca satışlar şube şube gelecek ve her şubenin cirosunu, fişini ve kârını ayrı
        göreceksin. Şimdiden girmen kurulumu kısaltır.
      </Aciklama>
    </>
  );
}
