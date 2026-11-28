import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
export const SUPABASE_ANAHTAR = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

/** Sunucu tarafında, giriş yapan kullanıcının yetkisiyle çalışan istemci */
export async function sunucuIstemcisi() {
  // Oturum her istekte okunur; bu sayfalar önceden hazırlanmaz.
  await connection();
  const cerezler = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANAHTAR, {
    cookies: {
      getAll: () => cerezler.getAll(),
      setAll(liste) {
        try {
          liste.forEach(({ name, value, options }) => cerezler.set(name, value, options));
        } catch {
          // Sunucu bileşeninden çağrıldıysa çerez yazılamaz; oturumu proxy yeniler.
        }
      },
    },
  });
}
