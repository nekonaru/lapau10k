import Link from "next/link";
import { getSettings } from "@/lib/data/settings";
import { waLink } from "@/lib/whatsapp";

export async function SiteFooter() {
  const settings = await getSettings();
  const contact = waLink(
    settings.no_wa_utama,
    "Halo Lapau 10.000, saya mau bertanya.",
  );

  return (
    <footer className="mt-16 bg-brown text-cream">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-orange-deep font-display text-xs font-bold text-white">
              10K
            </span>
            <span className="font-display text-lg font-bold">
              {settings.nama_toko || "Lapau 10.000"}
            </span>
          </div>
          <p className="mt-3 text-sm text-cream/70">
            {settings.tagline || "Pusat kuliner serba Rp10.000"}.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-cream/60">
            Jelajahi
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            {[
              { href: "/katalog", label: "Katalog menu" },
              { href: "/jadi-mitra", label: "Jadi mitra titipan" },
              { href: "/tentang", label: "Tentang kami" },
              { href: "/pesanan", label: "Cek status pesanan" },
              { href: "/privasi", label: "Kebijakan privasi" },
            ].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-cream/80 hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-cream/60">
            Kontak
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-cream/80">
            {contact ? (
              <li>
                <a href={contact} className="hover:text-white">
                  WhatsApp {settings.no_wa_utama}
                </a>
              </li>
            ) : (
              <li>Nomor WhatsApp belum diatur</li>
            )}
            <li>{settings.alamat_toko || "Alamat toko belum diatur"}</li>
            <li>
              Buka {settings.jam_buka || "-"} sampai {settings.jam_tutup || "-"}
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-cream/60">
            Untuk pengelola
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/admin" className="text-cream/80 hover:text-white">
                Panel admin
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/15 px-4 pt-4 pb-20 text-center text-xs text-cream/60 md:pb-4">
        <p>
          {new Date().getFullYear()} {settings.nama_toko || "Lapau 10.000"}.
          Nama, nomor HP, dan alamat hanya dipakai untuk memproses pesanan dan
          pengiriman.
        </p>
      </div>
    </footer>
  );
}
