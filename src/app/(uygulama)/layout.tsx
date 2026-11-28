import Link from "next/link";
import { Suspense } from "react";
import { UstMenu } from "@/components/UstMenu";
import { Logo } from "@/components/ui";
import { cikis } from "@/lib/eylemler";
import { oturum } from "@/lib/oturum";

async function FirmaKosesi() {
  const { firma } = await oturum();
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {firma.ornek && (
        <span className="rounded-full bg-sun px-3 py-[5px] text-[13px] font-bold text-[#3d2d00]">
          Örnek veri
        </span>
      )}
      <Link
        href="/ayarlar"
        className="flex h-11 items-center rounded-full border border-line-2 px-[18px] text-[15px] font-semibold text-ink no-underline hover:bg-soft"
      >
        {firma.ad} · Ayarlar
      </Link>
      <form action={cikis}>
        <button type="submit" className="h-11 rounded-full px-3 text-[15px] font-semibold text-ink-2 hover:bg-soft">
          Çıkış
        </button>
      </form>
    </div>
  );
}

function Iskelet() {
  return (
    <div aria-busy="true" className="flex flex-col gap-[22px]">
      <span className="sr-only">Yükleniyor…</span>
      <div className="h-[72px] w-2/3 max-w-[520px] rounded-2xl bg-soft" />
      <div className="h-[150px] rounded-[22px] bg-soft" />
      <div className="h-[320px] rounded-[22px] bg-soft" />
    </div>
  );
}

export default function UygulamaDuzeni({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="flex flex-wrap items-center gap-x-7 gap-y-2 border-b border-line px-4 py-3.5 sm:px-9">
        <Logo />
        <Suspense>
          <UstMenu />
        </Suspense>
        <Suspense>
          <FirmaKosesi />
        </Suspense>
      </header>
      <main className="mx-auto flex max-w-[1240px] flex-col gap-[22px] px-4 pt-8 pb-10 sm:px-9">
        <Suspense fallback={<Iskelet />}>{children}</Suspense>
      </main>
    </>
  );
}
