"use client";

import { useCart } from "@/components/cart-provider";

export function CartBadge() {
  const { count, ready } = useCart();
  if (!ready || count === 0) return null;
  return (
    <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-deep px-1 text-xs font-bold text-white">
      {count}
    </span>
  );
}
