"use client";

import { type ReactNode, useActionState, useEffect, useRef } from "react";
import type { Sonuc } from "@/lib/eylemler";

type Eylem = (fd: FormData) => Promise<Sonuc | void>;

const dugme =
  "inline-flex h-[46px] items-center justify-center rounded-full px-[22px] text-[15px] font-bold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50";
const turler = {
  ana: "bg-brand text-white hover:bg-brand-ink",
  koyu: "bg-ink text-white hover:bg-black",
  cizgili: "border border-line-2 bg-white text-ink hover:bg-soft",
  acik: "bg-[#ffd9c7] text-ink hover:bg-[#ffc9b0]",
  yazi: "h-auto rounded-none px-0 text-brand-ink underline",
};
export type DugmeTuru = keyof typeof turler;

function useEylem(eylem: Eylem, bitince?: () => void) {
  return useActionState(async (_once: Sonuc, fd: FormData): Promise<Sonuc> => {
    const s = (await eylem(fd)) ?? { tamam: true };
    if (!s.hata) bitince?.();
    return s;
  }, {});
}

function Hata({ durum }: { durum: Sonuc }) {
  if (!durum.hata) return null;
  return (
    <p role="alert" className="rounded-xl bg-peach px-4 py-3 text-[15px] font-semibold text-brand-deep">
      {durum.hata}
    </p>
  );
}

/** Sayfa içinde duran form: hata mesajını ve "kaydediliyor" durumunu kendisi gösterir. */
export function Form({
  eylem,
  children,
  kaydet = "Kaydet",
  tur = "ana",
  className = "flex flex-col gap-4",
  tamamYazi,
}: {
  eylem: Eylem;
  children: ReactNode;
  kaydet?: string;
  tur?: DugmeTuru;
  className?: string;
  tamamYazi?: string;
}) {
  const [durum, formEylem, bekliyor] = useEylem(eylem);
  return (
    <form action={formEylem} className={className}>
      {children}
      <Hata durum={durum} />
      {durum.tamam && tamamYazi && (
        <p role="status" className="text-[15px] font-semibold text-mint-ink">
          {tamamYazi}
        </p>
      )}
      <div>
        <button type="submit" disabled={bekliyor} className={`${dugme} ${turler[tur]}`}>
          {bekliyor ? "Kaydediliyor…" : kaydet}
        </button>
      </div>
    </form>
  );
}

/** Düğmeye basınca açılan pencere; içindeki form başarıyla kaydedilince kapanır. */
export function Pencere({
  dugmeYazi,
  dugmeTur = "cizgili",
  dugmeSinif = "",
  baslik,
  aciklama,
  eylem,
  children,
  kaydet = "Kaydet",
}: {
  dugmeYazi: ReactNode;
  dugmeTur?: DugmeTuru;
  dugmeSinif?: string;
  baslik: string;
  aciklama?: ReactNode;
  eylem: Eylem;
  children: ReactNode;
  kaydet?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [durum, formEylem, bekliyor] = useEylem(eylem, () => ref.current?.close());
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className={`${dugmeTur === "yazi" ? "text-[15px] font-bold" : dugme} ${turler[dugmeTur]} ${dugmeSinif}`}
      >
        {dugmeYazi}
      </button>
      <dialog
        ref={ref}
        onClick={(e) => e.target === ref.current && ref.current?.close()}
        className="m-auto w-[min(520px,calc(100vw-32px))] rounded-[22px] p-0 text-ink backdrop:bg-black/45"
      >
        <form action={formEylem} className="flex flex-col gap-4 p-6">
          <div>
            <h2 className="font-display text-2xl font-extrabold">{baslik}</h2>
            {aciklama && <p className="mt-1 text-[15px] leading-normal text-ink-2">{aciklama}</p>}
          </div>
          {children}
          <Hata durum={durum} />
          <div className="flex flex-wrap justify-end gap-2.5">
            <button type="button" onClick={() => ref.current?.close()} className={`${dugme} ${turler.cizgili}`}>
              Vazgeç
            </button>
            <button type="submit" disabled={bekliyor} className={`${dugme} ${turler.ana}`}>
              {bekliyor ? "Kaydediliyor…" : kaydet}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

/** Tek tıkla çalışan, önce soran düğme (silme gibi geri alınamayan işler için). */
export function OnayliDugme({
  eylem,
  alanlar,
  soru,
  children,
  tur = "yazi",
}: {
  eylem: Eylem;
  alanlar: Record<string, string>;
  soru: string;
  children: ReactNode;
  tur?: DugmeTuru;
}) {
  const [durum, formEylem, bekliyor] = useEylem(eylem);
  useEffect(() => {
    if (durum.hata) window.alert(durum.hata);
  }, [durum]);
  return (
    <form
      action={formEylem}
      onSubmit={(e) => {
        if (!window.confirm(soru)) e.preventDefault();
      }}
      className="inline"
    >
      {Object.entries(alanlar).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button
        type="submit"
        disabled={bekliyor}
        className={`${tur === "yazi" ? "text-[15px] font-bold" : dugme} ${turler[tur]}`}
      >
        {children}
      </button>
    </form>
  );
}
