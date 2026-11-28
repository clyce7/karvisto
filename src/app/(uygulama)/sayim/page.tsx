import { Aciklama, SayfaBasi } from "@/components/ui";

export const metadata = { title: "Sayım" };

export default function Sayim() {
  return (
    <>
      <SayfaBasi ust="Sayım" baslik="Sayım bölümü henüz hazır değil" />
      <Aciklama baslik="Burada ne olacak?">
        Hammadde sayımını girecek, elindeki malın kaç gün yeteceğini ve satışa göre gitmesi gereken
        miktar ile gerçekten giden miktar arasındaki farkı göreceksin. Bu bölüm ilk sürümden sonra
        eklenecek.
      </Aciklama>
    </>
  );
}
