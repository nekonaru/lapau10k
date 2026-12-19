import Link from "next/link";
import { CartBadge } from "@/components/cart-badge";

const navigation = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/jadi-mitra", label: "Jadi Mitra" },
  { href: "/tentang", label: "Tentang" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-brown/10 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-orange font-display text-sm font-bold text-white">
            10K
          </span>
          <span className="font-display text-xl font-bold tracking-tight">
            Lapau 10.000
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-brown/80 transition hover:text-orange"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/keranjang"
            className="inline-flex items-center rounded-full border border-brown/20 px-4 py-2 text-sm font-semibold transition hover:bg-cream-deep"
          >
            Keranjang
            <CartBadge />
          </Link>
          <details className="relative md:hidden">
            <summary className="cursor-pointer list-none rounded-full border border-brown/20 px-4 py-2 text-sm font-semibold">
              Menu
            </summary>
            <div className="absolute right-0 z-50 mt-2 w-48 rounded-2xl border border-brown/10 bg-white p-2 shadow-lg">
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-cream"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
