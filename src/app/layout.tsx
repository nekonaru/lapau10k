import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { siteUrl } from "@/lib/env";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Lapau 10.000 - Pusat kuliner serba Rp10.000",
    template: "%s | Lapau 10.000",
  },
  description:
    "Katalog dan pemesanan makanan serta minuman titipan UMKM di Lapau 10.000. Semua menu serba Rp10.000.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Lapau 10.000",
    title: "Lapau 10.000 - Pusat kuliner serba Rp10.000",
    description:
      "Pesan makanan dan minuman titipan UMKM, serba Rp10.000, antar ke seluruh Kota Padang atau ambil di tempat.",
  },
};

export const viewport: Viewport = {
  themeColor: "#fbf4e6",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
