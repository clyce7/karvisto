import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Form } from "@/components/form";
import { Alan, Logo } from "@/components/ui";
import { cikis, firmaOlustur } from "@/lib/eylemler";
import { firmaBul, kullanici } from "@/lib/oturum";

export const metadata = { title: "Başlangıç" };

async function Icerik() {
  const k = await kullanici();
  if (await firmaBul()) redirect("/pano");

  return (
    <>
      <div>
        <h1 className="font-display text-[34px] leading-[1.1] font-extrabold tracking-[-0.02em]">
          Firmanı tanıyalım
        </h1>
        <p className="mt-2 text-base leading-normal text-ink-2">
          İki dakikalık bir başlangıç. Buradaki her şeyi sonradan Ayarlar&apos;dan değiştirebilirsin.
        </p>
      </div>

      <Form eylem={firmaOlustur} kaydet="Başla">
        <Alan etiket="Firmanın adı" ad="ad" required maxLength={120} placeholder="Örnek: Güneş Baklava" />
        <div>
          <label htmlFor="subeler" className="mb-1.5 block text-[15px] font-semibold">
            Şubelerin
          </label>
          <textarea
            id="subeler"
            name="subeler"
            rows={4}
            aria-describedby="subeler-ipucu"
            placeholder={"Merkez\nÇarşı\nSahil"}
            className="w-full rounded-xl border border-[#d9cfc7] bg-white px-3.5 py-3 text-base"
          />
          <p id="subeler-ipucu" className="mt-1.5 text-sm text-muted">
            Her satıra bir şube adı yaz. Tek dükkânın varsa boş bırak; &ldquo;Merkez&rdquo; diye açarız.
          </p>
        </div>

        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-1.5 text-[15px] font-semibold">Nasıl başlamak istersin?</legend>
          <label className="flex cursor-pointer gap-3 rounded-2xl border border-line-2 p-4 has-checked:border-ink has-checked:bg-soft">
            <input type="radio" name="baslangic" value="ornek" defaultChecked className="mt-1 size-4 accent-[#c63d10]" />
            <span>
              <span className="block text-base font-bold">Örnek verilerle dene</span>
              <span className="block text-sm leading-normal text-ink-2">
                Hazır 8 reçete, 10 hammadde ve örnek satışlarla programı gez. Öğrenmenin en kolay yolu.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer gap-3 rounded-2xl border border-line-2 p-4 has-checked:border-ink has-checked:bg-soft">
            <input type="radio" name="baslangic" value="bos" className="mt-1 size-4 accent-[#c63d10]" />
            <span>
              <span className="block text-base font-bold">Boş başla</span>
              <span className="block text-sm leading-normal text-ink-2">
                Kendi hammaddelerini ve reçetelerini sıfırdan gir.
              </span>
            </span>
          </label>
        </fieldset>
      </Form>

      <form action={cikis} className="text-sm text-muted">
        {k.eposta} ile giriş yaptın.{" "}
        <button type="submit" className="font-bold text-brand-ink underline">
          Çıkış yap
        </button>
      </form>
    </>
  );
}

export default function Baslangic() {
  return (
    <main className="mx-auto flex min-h-screen max-w-[520px] flex-col justify-center gap-7 px-5 py-10">
      <Logo baglanti={false} />
      <Suspense fallback={<p className="text-muted">Yükleniyor…</p>}>
        <Icerik />
      </Suspense>
    </main>
  );
}
