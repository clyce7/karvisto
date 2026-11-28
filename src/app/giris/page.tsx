import { Logo } from "@/components/ui";
import { GirisFormu } from "./GirisFormu";

export const metadata = { title: "Giriş" };

export default function Giris() {
  return (
    <main className="mx-auto flex min-h-screen max-w-[440px] flex-col justify-center gap-7 px-5 py-10">
      <Logo baglanti={false} />
      <div>
        <h1 className="font-display text-[34px] leading-[1.1] font-extrabold tracking-[-0.02em]">
          Hoş geldin
        </h1>
        <p className="mt-2 text-base leading-normal text-ink-2">
          Reçetelerinin maliyetini, şubelerinin satışını ve kârını tek yerden gör.
        </p>
      </div>
      <GirisFormu />
    </main>
  );
}
