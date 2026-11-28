"use client";

import { useActionState, useState } from "react";
import { girisKoduDogrula, girisKoduGonder, type Sonuc } from "@/lib/eylemler";

const alan = "h-12 w-full rounded-xl border border-[#d9cfc7] bg-white px-3.5 text-base text-ink";
const dugme =
  "inline-flex h-12 w-full items-center justify-center rounded-full bg-brand px-6 text-base font-bold text-white hover:bg-brand-ink disabled:opacity-50";

export function GirisFormu() {
  const [eposta, setEposta] = useState("");
  const [adim, setAdim] = useState<"eposta" | "kod">("eposta");

  const [gonder, gonderEylem, gonderiyor] = useActionState(async (_o: Sonuc, fd: FormData) => {
    const s = await girisKoduGonder(fd);
    if (s.tamam) {
      setEposta(String(fd.get("eposta") ?? "").trim());
      setAdim("kod");
    }
    return s;
  }, {});
  const [dogrula, dogrulaEylem, dogruluyor] = useActionState(
    async (_o: Sonuc, fd: FormData) => (await girisKoduDogrula(fd)) ?? {},
    {},
  );

  if (adim === "eposta") {
    return (
      <form action={gonderEylem} className="flex flex-col gap-4">
        <div>
          <label htmlFor="eposta" className="mb-1.5 block text-[15px] font-semibold">
            E-posta adresin
          </label>
          <input
            id="eposta"
            aria-describedby="eposta-ipucu"
            name="eposta"
            type="email"
            required
            autoFocus
            autoComplete="email"
            defaultValue={eposta}
            placeholder="ornek@firma.com"
            className={alan}
          />
          <p id="eposta-ipucu" className="mt-1.5 text-sm text-muted">
            Şifre yok. Bu adrese 6 rakamlı bir giriş kodu göndereceğiz.
          </p>
        </div>
        {gonder.hata && (
          <p role="alert" className="rounded-xl bg-peach px-4 py-3 text-[15px] font-semibold text-brand-deep">
            {gonder.hata}
          </p>
        )}
        <button type="submit" disabled={gonderiyor} className={dugme}>
          {gonderiyor ? "Gönderiliyor…" : "Kod gönder"}
        </button>
      </form>
    );
  }

  return (
    <form action={dogrulaEylem} className="flex flex-col gap-4">
      <input type="hidden" name="eposta" value={eposta} />
      <p className="text-[15px] leading-normal text-ink-2">
        <strong className="text-ink">{eposta}</strong> adresine bir kod gönderdik. Gelen kutunda yoksa
        gereksiz (spam) klasörüne bak.
      </p>
      <label className="block">
        <span className="mb-1.5 block text-[15px] font-semibold">6 rakamlı kod</span>
        <input
          name="kod"
          required
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          pattern="[0-9]{6}"
          placeholder="000000"
          className={`${alan} text-center text-2xl font-bold tracking-[0.4em]`}
        />
      </label>
      {dogrula.hata && (
        <p role="alert" className="rounded-xl bg-peach px-4 py-3 text-[15px] font-semibold text-brand-deep">
          {dogrula.hata}
        </p>
      )}
      <button type="submit" disabled={dogruluyor} className={dugme}>
        {dogruluyor ? "Kontrol ediliyor…" : "Giriş yap"}
      </button>
      <button
        type="button"
        onClick={() => setAdim("eposta")}
        className="text-[15px] font-bold text-brand-ink underline"
      >
        Başka adres yaz ya da yeni kod iste
      </button>
    </form>
  );
}
