"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/cart-provider";

function IconHome() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3.5 10.5 12 3.5l8.5 7" />
      <path d="M5.5 9.5v11h13v-11" />
      <path d="M10 20.5v-5h4v5" />
    </svg>
  );
}

function IconBowl() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0Z" />
      <path d="M9 8c0-1.6 1.5-1.8 1.5-3.5M14 8c0-1.6 1.5-1.8 1.5-3.5" />
      <path d="M7 20.5h10" />
    </svg>
  );
}

function IconBag() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 8h14l-1 12.5H6L5 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

function IconStore() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 9.5 5.5 4h13L20 9.5" />
      <path d="M4 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" />
      <path d="M5.5 12v8.5h13V12" />
      <path d="M10 20.5v-4.5h4v4.5" />
    </svg>
  );
}

const tabs = [
  { href: "/", label: "Beranda", Icon: IconHome },
  { href: "/katalog", label: "Katalog", Icon: IconBowl },
  { href: "/keranjang", label: "Keranjang", Icon: IconBag },
  { href: "/jadi-mitra", label: "Mitra", Icon: IconStore },
];

export function MobileTabBar() {
  const pathname = usePathname();
  const { count, ready } = useCart();

  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-brown/10 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {tabs.map((tab) => {
          const active =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors active:scale-95 ${
                  active ? "text-orange-deep" : "text-brown/60"
                }`}
              >
                <span
                  className={`grid h-7 w-12 place-items-center rounded-full transition-all duration-200 ${
                    active ? "bg-orange/15" : ""
                  }`}
                >
                  <tab.Icon />
                </span>
                <span className="relative">
                  {tab.label}
                  {tab.href === "/keranjang" && ready && count > 0 ? (
                    <span className="ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-deep px-1 text-[10px] text-white">
                      {count}
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
