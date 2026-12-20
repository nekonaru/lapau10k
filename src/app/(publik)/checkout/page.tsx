import { CheckoutForm } from "@/components/checkout-form";
import { getSettings, getZones } from "@/lib/data/settings";

export const dynamic = "force-dynamic";

export const metadata = { title: "Checkout" };

function toNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export default async function CheckoutPage() {
  const [zones, settings] = await Promise.all([getZones(), getSettings()]);
  const gelombang = (settings.gelombang_antar || "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-deep">
        Pesanan
      </p>
      <h1 className="mt-1 font-display text-3xl font-bold">Checkout</h1>
      <ol className="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold">
        {["Keranjang", "Data pengantaran", "Pembayaran"].map((label, index) => {
          const state = index < 1 ? "done" : index === 1 ? "current" : "next";
          return (
            <li key={label} className="flex items-center gap-2">
              <span
                className={`grid h-6 w-6 place-items-center rounded-full text-[11px] ${
                  state === "done"
                    ? "bg-leaf-deep text-white"
                    : state === "current"
                      ? "bg-orange-deep text-white"
                      : "border border-brown/20 bg-white text-brown/40"
                }`}
              >
                {state === "done" ? "✓" : index + 1}
              </span>
              <span className={state === "next" ? "text-brown/40" : "text-brown"}>
                {label}
              </span>
              {index < 2 ? (
                <span aria-hidden className="mx-1 h-px w-5 bg-brown/20" />
              ) : null}
            </li>
          );
        })}
      </ol>
      <p className="mt-4 max-w-2xl text-sm text-brown/70">
        Isi data pengiriman. Total akhir dihitung di server, termasuk kode unik
        transfer.
      </p>
      <div className="mt-8">
        <CheckoutForm
          zones={zones}
          minimalPorsi={toNumber(settings.minimal_porsi, 3)}
          gratisOngkirMin={toNumber(settings.gratis_ongkir_min, 10)}
          gelombang={gelombang.length > 0 ? gelombang : ["11:00"]}
          tokoBuka={settings.toko_buka !== "0"}
        />
      </div>
    </div>
  );
}
