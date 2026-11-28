import { BosDurum, Dugme, SayfaBasi } from "./ui";

const aciklama: Record<string, string> = {
  Satışlar: "Hangi üründen ne kadar sattığını, günün hangi saatinde yoğun olduğunu ve cironun hangi kategoriden geldiğini burada göreceksin.",
  Şubeler: "Şubelerinin cirosunu, fiş sayısını ve sepet ortalamasını yan yana burada göreceksin.",
  "Kâr-Zarar": "Kasaya giren her 100 TL'nin nereye gittiğini ve ay sonunda ne kadar kâr ettiğini burada göreceksin.",
};

/** Satış verisi bağlanmamış firmalarda satışa dayalı ekranların yerinde durur. */
export function SatisYok({ ekran }: { ekran: string }) {
  return (
    <>
      <SayfaBasi ust={ekran} baslik="Satış verisi henüz bağlı değil" />
      <BosDurum
        baslik="Kasa programın bağlanınca burası dolacak"
        eylem={
          <>
            <Dugme tur="ana" href="/receteler">
              Reçetelerine git
            </Dugme>
            <Dugme href="/hammaddeler">Hammaddelerine git</Dugme>
          </>
        }
      >
        {aciklama[ekran]} Kasa programı bağlantısı bir sonraki sürümde geliyor. O zamana kadar hammadde ve
        reçetelerini girip maliyetlerini görebilirsin.
      </BosDurum>
    </>
  );
}
