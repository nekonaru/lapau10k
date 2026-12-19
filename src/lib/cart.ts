export interface CartItem {
  id: string;
  slug: string;
  nama: string;
  harga: number;
  foto: string | null;
  qty: number;
}

export const CART_STORAGE_KEY = "lapau-cart-v1";
export const MAX_QTY_PER_ITEM = 20;

export function addItem(items: CartItem[], item: Omit<CartItem, "qty">, qty = 1): CartItem[] {
  const existing = items.find((entry) => entry.id === item.id);
  if (existing) {
    return items.map((entry) =>
      entry.id === item.id
        ? { ...entry, qty: Math.min(entry.qty + qty, MAX_QTY_PER_ITEM) }
        : entry,
    );
  }
  return [...items, { ...item, qty: Math.min(qty, MAX_QTY_PER_ITEM) }];
}

export function updateQty(items: CartItem[], id: string, qty: number): CartItem[] {
  if (qty <= 0) return removeItem(items, id);
  return items.map((entry) =>
    entry.id === id ? { ...entry, qty: Math.min(qty, MAX_QTY_PER_ITEM) } : entry,
  );
}

export function removeItem(items: CartItem[], id: string): CartItem[] {
  return items.filter((entry) => entry.id !== id);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, entry) => sum + entry.qty, 0);
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, entry) => sum + entry.harga * entry.qty, 0);
}
