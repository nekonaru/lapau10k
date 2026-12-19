import { describe, expect, it } from "vitest";
import {
  addItem,
  cartCount,
  cartSubtotal,
  MAX_QTY_PER_ITEM,
  removeItem,
  updateQty,
  type CartItem,
} from "@/lib/cart";

const mie: Omit<CartItem, "qty"> = {
  id: "p1",
  slug: "mie-ayam",
  nama: "Mie Ayam",
  harga: 10000,
  foto: null,
};

describe("cart helpers", () => {
  it("adds a new item", () => {
    const items = addItem([], mie, 2);
    expect(items).toHaveLength(1);
    expect(items[0].qty).toBe(2);
  });

  it("merges the same item and caps the quantity", () => {
    const items = addItem(addItem([], mie, 15), mie, 15);
    expect(items).toHaveLength(1);
    expect(items[0].qty).toBe(MAX_QTY_PER_ITEM);
  });

  it("updates and removes", () => {
    const items = addItem([], mie, 1);
    expect(updateQty(items, "p1", 4)[0].qty).toBe(4);
    expect(removeItem(items, "p1")).toHaveLength(0);
    expect(updateQty(items, "p1", 0)).toHaveLength(0);
  });

  it("counts items and subtotal", () => {
    const items = addItem(addItem([], mie, 2), { ...mie, id: "p2", harga: 5000 }, 3);
    expect(cartCount(items)).toBe(5);
    expect(cartSubtotal(items)).toBe(35000);
  });
});
