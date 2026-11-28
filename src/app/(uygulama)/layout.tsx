import { Suspense } from "react";
import { UstMenu } from "@/components/UstMenu";
import { Logo } from "@/components/ui";
import { firma, subeleriGetir } from "@/lib/veri";

export default function UygulamaDuzeni({ children }: LayoutProps<"/">) {
  const subeSayisi = subeleriGetir().length;
  return (
    <>
      <header className="flex flex-wrap items-center gap-x-7 gap-y-2 border-b border-line px-4 py-3.5 sm:px-9">
        <Logo />
        <Suspense>
          <UstMenu />
        </Suspense>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-sun px-3 py-[5px] text-[13px] font-bold text-[#3d2d00]">
            Örnek veri
          </span>
          <span className="flex h-11 items-center rounded-full border border-line-2 px-[18px] text-[15px] font-semibold">
            {firma.ad} · {subeSayisi} şube
          </span>
        </div>
      </header>
      <main className="mx-auto flex max-w-[1240px] flex-col gap-[22px] px-4 pt-8 pb-10 sm:px-9">
        {children}
      </main>
    </>
  );
}
