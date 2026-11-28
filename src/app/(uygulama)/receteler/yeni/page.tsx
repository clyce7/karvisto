import Link from "next/link";
import { Form } from "@/components/form";
import { Aciklama, SayfaBasi } from "@/components/ui";
import { receteEkle } from "@/lib/eylemler";
import { oturum } from "@/lib/oturum";
import { ReceteAlanlari } from "../ReceteAlanlari";

export const metadata = { title: "Yeni reçete" };

export default async function YeniRecete({ searchParams }: PageProps<"/receteler/yeni">) {
  await oturum();
  const ara = (await searchParams).tur === "ara";

  return (
    <>
      <SayfaBasi
        ust={
          <Link href={ara ? "/receteler?sekme=ara" : "/receteler"} className="text-brand-ink">
            Reçeteler
          </Link>
        }
        baslik={ara ? "Yeni ara ürün" : "Yeni reçete"}
      />
      <div className="flex flex-wrap items-start gap-[18px]">
        <div className="min-w-0 flex-[1.4_1_480px] rounded-[22px] border border-line p-6">
          <Form eylem={receteEkle} kaydet="Kaydet ve içeriğini gir">
            <ReceteAlanlari ara={ara} />
          </Form>
        </div>
        <div className="min-w-0 flex-[1_1_300px]">
          <Aciklama baslik={ara ? "Ara ürün nedir?" : "Sonra ne olacak?"}>
            {ara
              ? "Satmadığın ama başka ürünlerin içine giren şeyler: hamur, şerbet, krema, iç harç. Bir kez girersin, bütün reçetelerde kullanırsın; fiyatı değişince hepsi birlikte güncellenir."
              : "Kaydedince reçetenin sayfası açılır. Orada içine giren hammaddeleri, işçiliği ve giderleri eklersin; maliyet ve önerilen fiyat anında hesaplanır."}
          </Aciklama>
        </div>
      </div>
    </>
  );
}
