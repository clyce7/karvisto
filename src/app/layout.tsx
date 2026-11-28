import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Karvisto", template: "%s · Karvisto" },
  description: "Üretip satan işletmeler için reçete, maliyet, satış ve kâr-zarar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
