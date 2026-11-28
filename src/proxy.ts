import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

// Her istekte oturumu tazeler ve giriş yapmamış kullanıcıyı giriş sayfasına yollar.
const ACIK_YOLLAR = ["/giris", "/kurulum"];

export async function proxy(istek: NextRequest) {
  let yanit = NextResponse.next({ request: istek });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => istek.cookies.getAll(),
        setAll(liste) {
          liste.forEach(({ name, value }) => istek.cookies.set(name, value));
          yanit = NextResponse.next({ request: istek });
          liste.forEach(({ name, value, options }) => yanit.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const girisli = Boolean(data?.claims);
  const yol = istek.nextUrl.pathname;
  const acik = ACIK_YOLLAR.some((a) => yol === a || yol.startsWith(`${a}/`));

  if (!girisli && !acik) {
    const adres = istek.nextUrl.clone();
    adres.pathname = "/giris";
    adres.search = "";
    return NextResponse.redirect(adres);
  }
  if (girisli && yol === "/giris") {
    const adres = istek.nextUrl.clone();
    adres.pathname = "/pano";
    return NextResponse.redirect(adres);
  }
  return yanit;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
