"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  addItem,
  cartCount,
  cartSubtotal,
  CART_STORAGE_KEY,
  removeItem,
  updateQty,
  type CartItem,
} from "@/lib/cart";

interface CartContextValue {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let stored: CartItem[] = [];
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) stored = JSON.parse(raw) as CartItem[];
    } catch {
      // Corrupt storage: start with an empty cart.
    }
    // localStorage only exists after mount, so the cart hydrates here once.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(stored);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      count: cartCount(items),
      subtotal: cartSubtotal(items),
      add: (item, qty = 1) =>
        setItems((current) => addItem(current, item, qty)),
      setQty: (id, qty) => setItems((current) => updateQty(current, id, qty)),
      remove: (id) => setItems((current) => removeItem(current, id)),
      clear: () => setItems([]),
    }),
    [items, ready],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
