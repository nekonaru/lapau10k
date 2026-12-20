import { CartView } from "@/components/cart-view";

export const metadata = { title: "Keranjang" };

export default function KeranjangPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-deep">
        Pesanan
      </p>
      <h1 className="mt-1 font-display text-3xl font-bold">Keranjang</h1>
      <p className="mt-2 text-sm text-brown/70">
        Periksa jumlah sebelum lanjut mengisi data pengiriman.
      </p>
      <div className="mt-8">
        <CartView />
      </div>
    </div>
  );
}
