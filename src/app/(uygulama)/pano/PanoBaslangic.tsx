import Link from "next/link";
import { Aciklama, Dugme, Kutu, SayfaBasi } from "@/components/ui";
import { tl, yuzde } from "@/lib/bicim";
import type { Veri } from "@/lib/veri";

function Adim({
  tamam,
  no,
  baslik,
  children,
  href,
  dugme,
}: {
  tamam: boolean;
  no: number;
  baslik: string;
  children: React.ReactNode;
  href?: string;
  dugme?: string;
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-row py-[18px] last:border-b-0">
      {tamam ? (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mint text-mint-ink">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12l5 5 9-10" />
          </svg>
          <span className="sr-only">Tamamlandı:</span>
        </span>
      ) : (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">
          {no}
        </span>
      )}
      <span className="min-w-0 flex-[1_1_260px]">
        <span className="block text-base font-bold">{baslik}</span>
        <span className="block text-[15px] leading-normal text-ink-2">{children}</span>
      </span>
      {href && dugme && (
        <Dugme tur={tamam ? "cizgili" : "ana"} href={href} className="h-11">
          {dugme}
        </Dugme>
      )}
    </li>
  );
}

/** Satış verisi bağlı olmayan firmanın panosu: ne yapılacağını sırayla gösterir. */
export function PanoBaslangic({ v, firmaAdi }: { v: Veri; firmaAdi: string }) {
  const hammaddeler = v.hammaddeler();
  const receteler = v.receteler().filter((r) => !r.ara);
  const fiyatsiz = hammaddeler.filter((h) => h.fiyat === null).length;
  const satissiz = receteler.filter((r) => r.durum === "satis-yok" || r.durum === "bos").length;
  const hedefte = receteler.filter((r) => r.durum === "hedefte").length;
  const ustunde = receteler.filter((r) => r.durum === "ustunde" || r.durum === "zarar").length;
  const zam = v.zamUyarisi();

  return (
    <>
      <SayfaBasi
        ust={firmaAdi}
        baslik={receteler.length === 0 ? "Hoş geldin, birlikte kuralım" : `${receteler.length} ürününün maliyeti hazır`}
      />

      {receteler.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-[18px]">
          <Kutu ton="mint" etiket="Hedefte" deger={hedefte} alt="Fiyatı yerinde olan ürün" />
          <Kutu ton="peach" etiket="Fiyat bekliyor" deger={ustunde} alt="Maliyeti hedefin üstünde" />
          <Kutu ton="sky" etiket="Hammadde" deger={hammaddeler.length} alt={fiyatsiz > 0 ? `${fiyatsiz} tanesinin fiyatı yok` : "Hepsinin fiyatı girili"} />
        </div>
      )}

      {zam && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3.5 rounded-[22px] bg-ink px-[26px] py-5">
          <div className="min-w-0 flex-[1_1_420px]">
            <div className="font-display text-xl font-bold text-white">
              {zam.hammadde} {yuzde(zam.yuzde)} zamlandı
            </div>
            <div className="mt-1 text-[15px] text-[#e7ddd6]">
              {zam.recete.recete.ad}: {zam.recete.recete.partiAdi} başı {tl(zam.partiKaybi)} kaybediyorsun.
            </div>
          </div>
          <Dugme tur="acik" href={`/receteler/${zam.recete.recete.id}`}>
            Fiyatı gözden geçir
          </Dugme>
        </div>
      )}

      <section className="rounded-[22px] border border-line px-6 py-2">
        <ol>
          <Adim tamam={hammaddeler.length > 0} no={1} baslik="Hammaddelerini ekle" href="/hammaddeler" dugme={hammaddeler.length > 0 ? "Hammaddeler" : "Hammadde ekle"}>
            {hammaddeler.length > 0
              ? `${hammaddeler.length} hammadde girili.`
              : "Un, şeker, tereyağı… Aldığın her şeyi fiyatıyla gir."}
          </Adim>
          <Adim tamam={receteler.length > 0} no={2} baslik="Reçetelerini gir" href={receteler.length > 0 ? "/receteler" : "/receteler/yeni"} dugme={receteler.length > 0 ? "Reçeteler" : "Reçete ekle"}>
            {receteler.length > 0
              ? `${receteler.length} ürünün reçetesi girili.`
              : "Bir tepsiye ya da partiye ne kadar ne girdiğini yaz; maliyeti biz hesaplarız."}
          </Adim>
          <Adim tamam={receteler.length > 0 && satissiz === 0} no={3} baslik="Satış fiyatlarını yaz" href="/receteler" dugme="Reçeteler">
            {receteler.length === 0
              ? "Reçete girdikten sonra satış fiyatını yazınca kârını görürsün."
              : satissiz === 0
                ? "Bütün ürünlerin satış fiyatı girili."
                : `${satissiz} ürünün satış fiyatı ya da içeriği eksik.`}
          </Adim>
          <Adim tamam={false} no={4} baslik="Kasa programını bağla">
            Satışların her sabah kendiliğinden gelsin. Bu adım bir sonraki sürümde açılacak.
          </Adim>
        </ol>
      </section>

      <Aciklama baslik="Takıldığın bir yer mi var?">
        Her ekranın altında o ekranı anlatan kısa bir not var. Önce{" "}
        <Link href="/hammaddeler" className="font-bold text-brand-ink">
          hammaddelerden
        </Link>{" "}
        başlaman en kolayı.
      </Aciklama>
    </>
  );
}
