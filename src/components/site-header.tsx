import Link from "next/link";
import { CartBadge } from "@/components/cart-badge";
import { DesktopNav, MobileMenu } from "@/components/site-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-brown/10 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-orange-deep font-display text-sm font-bold text-white">
            10K
          </span>
          <span className="font-display text-xl font-bold tracking-tight">
            Lapau 10.000
          </span>
        </Link>

        <DesktopNav />

        <div className="flex items-center gap-2">
          <Link
            href="/keranjang"
            className="inline-flex min-h-11 items-center rounded-full border border-brown/20 bg-white/60 px-4 text-sm font-semibold transition-colors hover:border-brown/40 hover:bg-cream-deep"
          >
            Keranjang
            <CartBadge />
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
