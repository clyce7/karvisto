import Link from "next/link";
import { type ReactNode, useId } from "react";

type Ton = "peach" | "sky" | "sun" | "mint" | "soft" | "ink";

const tonSinifi: Record<Ton, { zemin: string; yazi: string }> = {
  peach: { zemin: "bg-peach", yazi: "text-peach-ink" },
  sky: { zemin: "bg-sky", yazi: "text-sky-ink" },
  sun: { zemin: "bg-sun", yazi: "text-sun-ink" },
  mint: { zemin: "bg-mint", yazi: "text-mint-ink" },
  soft: { zemin: "bg-soft", yazi: "text-ink-2" },
  ink: { zemin: "bg-ink", yazi: "text-[#e7ddd6]" },
};

/** baglanti=false: giriş gibi, henüz panoya gidilemeyen sayfalarda düz yazı olarak durur */
export function Logo({ baglanti = true }: { baglanti?: boolean }) {
  const ic = (
    <>
      <span className="flex size-[34px] items-center justify-center rounded-full bg-brand font-display text-[17px] font-extrabold text-white">
        K
      </span>
      <span className="font-display text-[21px] font-extrabold text-ink">Karvisto</span>
    </>
  );
  if (!baglanti) return <div className="flex items-center gap-2.5">{ic}</div>;
  return (
    <Link href="/pano" className="flex items-center gap-2.5 no-underline">
      {ic}
    </Link>
  );
}

/** Sayfanın üstü: küçük açıklama + sonucu söyleyen büyük başlık + sağda eylemler */
export function SayfaBasi({
  ust,
  baslik,
  children,
}: {
  ust: ReactNode;
  baslik: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-0 grow">
        <div className="text-[15px] text-muted">{ust}</div>
        <h1 className="mt-1 font-display text-[32px] leading-[1.1] font-extrabold tracking-[-0.02em] sm:text-[40px]">
          {baslik}
        </h1>
      </div>
      {children}
    </div>
  );
}

export function Kart({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-[22px] border border-line p-6 ${className}`}>{children}</section>;
}

export function KartBasligi({ children, sag }: { children: ReactNode; sag?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="font-display text-xl font-bold">{children}</h2>
      {sag}
    </div>
  );
}

/** Renkli büyük rakam kutusu */
export function Kutu({
  ton,
  etiket,
  deger,
  alt,
  kucuk = false,
}: {
  ton: Ton;
  etiket: ReactNode;
  deger: ReactNode;
  alt?: ReactNode;
  kucuk?: boolean;
}) {
  const t = tonSinifi[ton];
  return (
    <div className={`rounded-[22px] px-6 py-[22px] ${t.zemin}`}>
      <div className={`text-[15px] font-semibold ${t.yazi}`}>{etiket}</div>
      <div
        className={`mt-2 font-display font-extrabold tracking-[-0.02em] ${ton === "ink" ? "text-white" : "text-ink"} ${kucuk ? "text-[30px]" : "text-[38px]"}`}
      >
        {deger}
      </div>
      {alt && <div className={`mt-1.5 text-sm font-semibold ${t.yazi}`}>{alt}</div>}
    </div>
  );
}

type HapTon = "peach" | "mint" | "sun" | "sky" | "soft" | "ink";
const hapSinifi: Record<HapTon, string> = {
  peach: "bg-peach text-brand-deep",
  mint: "bg-mint text-mint-ink",
  sun: "bg-sun text-[#3d2d00]",
  sky: "bg-sky text-sky-ink",
  soft: "bg-soft text-ink-2",
  ink: "bg-ink text-white",
};

export function Hap({ ton, children }: { ton: HapTon; children: ReactNode }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-[5px] text-[13px] font-bold whitespace-nowrap ${hapSinifi[ton]}`}
    >
      {children}
    </span>
  );
}

type DugmeTur = "ana" | "koyu" | "cizgili" | "acik";
const dugmeSinifi: Record<DugmeTur, string> = {
  ana: "bg-brand text-white hover:bg-brand-ink",
  koyu: "bg-ink text-white hover:bg-black",
  cizgili: "border border-line-2 bg-white text-ink hover:bg-soft",
  acik: "bg-[#ffd9c7] text-ink hover:bg-[#ffc9b0]",
};
const dugmeTemel =
  "inline-flex h-[46px] items-center justify-center rounded-full px-[22px] text-[15px] font-bold no-underline whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50";

export function Dugme({
  tur = "cizgili",
  href,
  children,
  className = "",
  ...kalan
}: {
  tur?: DugmeTur;
  href?: string;
  children: ReactNode;
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const sinif = `${dugmeTemel} ${dugmeSinifi[tur]} ${className}`;
  if (href) {
    return (
      <Link href={href} className={sinif}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={sinif} {...kalan}>
      {children}
    </button>
  );
}

/** Yatay doluluk çubuğu. oran 0-1 */
export function Cubuk({
  oran,
  renk = "bg-brand",
  kalin = false,
}: {
  oran: number;
  renk?: string;
  kalin?: boolean;
}) {
  const h = kalin ? "h-3" : "h-2";
  return (
    <div className={`${h} rounded-full bg-soft`} aria-hidden="true">
      <div
        className={`${h} rounded-full ${renk}`}
        style={{ width: `${Math.max(0, Math.min(1, oran)) * 100}%` }}
      />
    </div>
  );
}

/** Ekranın altındaki "bu ne demek?" açıklaması */
export function Aciklama({
  baslik,
  children,
  ton = "soft",
  sag,
}: {
  baslik: ReactNode;
  children: ReactNode;
  ton?: "soft" | "sky";
  sag?: ReactNode;
}) {
  const sinif = ton === "sky" ? "bg-sky text-[#12294a]" : "bg-soft text-ink";
  return (
    <aside className={`flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[22px] px-[26px] py-5 ${sinif}`}>
      <div className="min-w-0 flex-[1_1_420px]">
        <div className="text-base font-bold">{baslik}</div>
        <div className={`mt-1 text-[15px] leading-normal ${ton === "sky" ? "" : "text-ink-2"}`}>{children}</div>
      </div>
      {sag}
    </aside>
  );
}

/** Zaman aralığı gibi seçimler. Şimdilik yalnız seçili olan çalışır. */
export function Secim({ secenekler, secili }: { secenekler: string[]; secili: string }) {
  return (
    <div className="flex flex-wrap gap-1.5 rounded-[24px] bg-soft p-1">
      {secenekler.map((s) =>
        s === secili ? (
          <span
            key={s}
            aria-current="true"
            className="flex h-10 items-center rounded-full bg-white px-[18px] text-sm font-bold text-ink"
          >
            {s}
          </span>
        ) : (
          <button
            key={s}
            type="button"
            disabled
            title="Satış verisi bağlanınca açılacak"
            className="h-10 cursor-not-allowed rounded-full px-[18px] text-sm font-semibold text-muted"
          >
            {s}
          </button>
        ),
      )}
    </div>
  );
}

export function TabloKutusu({ children, alt }: { children: ReactNode; alt?: ReactNode }) {
  return (
    <>
      <div className="relative overflow-x-auto">{children}</div>
      {alt && <div className="px-3 pt-3.5 pb-1.5 text-sm text-muted">{alt}</div>}
    </>
  );
}

const alanSinifi =
  "h-12 w-full rounded-xl border border-[#d9cfc7] bg-white px-3.5 text-base text-ink placeholder:text-[#8a7d74]";

/** Etiketli metin kutusu. ipucu: kutunun altındaki kısa açıklama. */
export function Alan({
  etiket,
  ad,
  ipucu,
  son,
  ...kalan
}: {
  etiket: string;
  ad: string;
  ipucu?: ReactNode;
  /** kutunun sağında duran birim yazısı: TL, kg... */
  son?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">
        {etiket}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          name={ad}
          autoComplete="off"
          aria-describedby={ipucu ? `${id}-ipucu` : undefined}
          className={alanSinifi}
          {...kalan}
        />
        {son && (
          <span aria-hidden="true" className="shrink-0 text-[15px] font-semibold text-ink-2">
            {son}
          </span>
        )}
      </div>
      {ipucu && (
        <p id={`${id}-ipucu`} className="mt-1.5 text-sm text-muted">
          {ipucu}
        </p>
      )}
    </div>
  );
}

export function Secenek({
  etiket,
  ad,
  ipucu,
  children,
  ...kalan
}: {
  etiket: string;
  ad: string;
  ipucu?: ReactNode;
  children: ReactNode;
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">
        {etiket}
      </label>
      <select id={id} name={ad} aria-describedby={ipucu ? `${id}-ipucu` : undefined} className={alanSinifi} {...kalan}>
        {children}
      </select>
      {ipucu && (
        <p id={`${id}-ipucu`} className="mt-1.5 text-sm text-muted">
          {ipucu}
        </p>
      )}
    </div>
  );
}

/** Henüz veri olmayan ekranlar için: ne olduğunu ve ne yapılacağını söyler */
export function BosDurum({
  baslik,
  children,
  eylem,
}: {
  baslik: string;
  children: ReactNode;
  eylem?: ReactNode;
}) {
  return (
    <div className="rounded-[22px] border border-dashed border-line-2 px-6 py-12 text-center">
      <h2 className="font-display text-2xl font-extrabold">{baslik}</h2>
      <p className="mx-auto mt-2 max-w-[520px] text-base leading-normal text-ink-2">{children}</p>
      {eylem && <div className="mt-5 flex flex-wrap justify-center gap-2.5">{eylem}</div>}
    </div>
  );
}
