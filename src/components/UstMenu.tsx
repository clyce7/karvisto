"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menu = [
  { href: "/pano", ad: "Pano" },
  { href: "/satislar", ad: "Satışlar" },
  { href: "/subeler", ad: "Şubeler" },
  { href: "/receteler", ad: "Reçeteler" },
  { href: "/hammaddeler", ad: "Hammaddeler" },
  { href: "/kar-zarar", ad: "Kâr-Zarar" },
  { href: "/sayim", ad: "Sayım" },
];

export function UstMenu() {
  const yol = usePathname();
  return (
    <nav aria-label="Ana menü" className="-mx-1 flex grow gap-1 overflow-x-auto px-1 py-1">
      {menu.map((m) => {
        const aktif = yol === m.href || yol.startsWith(`${m.href}/`);
        return (
          <Link
            key={m.href}
            href={m.href}
            aria-current={aktif ? "page" : undefined}
            className={`flex h-11 shrink-0 items-center rounded-full px-4 text-[15px] font-semibold no-underline ${
              aktif ? "bg-ink text-white" : "text-ink-2 hover:bg-soft"
            }`}
          >
            {m.ad}
          </Link>
        );
      })}
    </nav>
  );
}
