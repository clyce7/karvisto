import { Alan, Secenek } from "@/components/ui";
import { alanaYaz } from "@/lib/bicim";
import type { Recete } from "@/lib/hesap";

/** Yeni reçete ve reçete düzenleme formlarının ortak alanları */
export function ReceteAlanlari({ r, ara }: { r?: Recete; ara: boolean }) {
  return (
    <>
      <input type="hidden" name="tur" value={ara ? "ara" : "satis"} />
      <Alan
        etiket="Adı"
        ad="ad"
        required
        maxLength={120}
        defaultValue={r?.ad}
        placeholder={ara ? "Örnek: Baklava hamuru" : "Örnek: Fıstıklı Baklava"}
      />
      {!ara && (
        <Alan
          etiket="Kategori"
          ad="kategori"
          maxLength={60}
          defaultValue={r?.kategori}
          placeholder="Örnek: Baklava"
          ipucu="Benzer ürünleri bir arada görmek için. Boş bırakabilirsin."
        />
      )}
      <div className="grid grid-cols-2 gap-3">
        <Alan
          etiket="Bir seferde ne yapıyorsun?"
          ad="parti"
          maxLength={30}
          defaultValue={r?.partiAdi ?? (ara ? "parti" : "tepsi")}
          ipucu="tepsi, parti, kazan…"
        />
        <Secenek etiket={ara ? "Ölçü birimi" : "Nasıl satıyorsun?"} ad="birim" defaultValue={r?.birim ?? "kg"}>
          <option value="kg">Kiloyla (kg)</option>
          <option value="lt">Litreyle (lt)</option>
          <option value="adet">Taneyle (adet)</option>
        </Secenek>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Alan
          etiket="Bir seferde ne kadar çıkıyor?"
          ad="verim"
          required
          inputMode="decimal"
          defaultValue={alanaYaz(r?.verim)}
          placeholder="Örnek: 3,2"
          ipucu="Seçtiğin birimle: 3,2 kg ya da 100 adet"
        />
        {!ara && (
          <Alan
            etiket="Kaç dilim?"
            ad="dilim"
            inputMode="numeric"
            defaultValue={r?.dilim ?? ""}
            placeholder="Örnek: 64"
            ipucu="Dilimlemiyorsan boş bırak"
          />
        )}
      </div>
      {!ara && (
        <>
          <Alan
            etiket="Satış fiyatı"
            ad="satis"
            son="TL"
            inputMode="decimal"
            defaultValue={alanaYaz(r?.satisFiyati || null, true)}
            placeholder="Örnek: 1050"
            ipucu="1 kg, 1 lt ya da 1 adet için. Bilmiyorsan boş bırak; maliyeti görünce karar verirsin."
          />
          <Alan
            etiket="Alerjenler"
            ad="alerjenler"
            defaultValue={r?.alerjenler.join(", ")}
            placeholder="Örnek: Gluten, Süt"
            ipucu="Aralarına virgül koy. Boş bırakabilirsin."
          />
        </>
      )}
    </>
  );
}
