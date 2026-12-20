"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/pesanan", label: "Pesanan" },
  { href: "/admin/produk", label: "Produk" },
  { href: "/admin/kategori", label: "Kategori" },
  { href: "/admin/pengajuan", label: "Pengajuan mitra" },
  { href: "/admin/ulasan", label: "Ulasan" },
  { href: "/admin/mitra", label: "Mitra" },
  { href: "/admin/rekap", label: "Rekap pembayaran" },
  { href: "/admin/menu-harian", label: "Menu harian" },
  { href: "/admin/shift", label: "Shift admin" },
  { href: "/admin/pengaturan", label: "Pengaturan" },
];

export function AdminNav({
  orientation = "vertical",
}: {
  orientation?: "vertical" | "horizontal";
}) {
  const pathname = usePathname();
  return (
    <nav
      className={
        orientation === "vertical"
          ? "space-y-1"
          : "flex gap-1 whitespace-nowrap pb-1"
      }
    >
      {items.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`block rounded-xl px-3 py-2 text-sm font-medium transition ${
              active
                ? "bg-orange-deep text-white"
                : "text-brown/70 hover:bg-cream-deep hover:text-brown"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
