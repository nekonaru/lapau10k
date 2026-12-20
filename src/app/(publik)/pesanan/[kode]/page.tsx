import { OrderStatusView } from "@/components/order-status-view";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { getOrderStatus } from "@/lib/data/orders";

export const dynamic = "force-dynamic";

export const metadata = { title: "Status pesanan" };

export default async function PesananPage({
  params,
  searchParams,
}: {
  params: Promise<{ kode: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { kode } = await params;
  const { token } = await searchParams;

  if (!token) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <h1 className="font-display text-3xl font-bold">Status pesanan</h1>
        <p className="mt-2 text-sm text-brown/70">
          Masukkan token dari link WhatsApp untuk membuka pesanan{" "}
          <strong>{kode}</strong>.
        </p>
        <form method="get" className="mt-6 space-y-4 rounded-3xl border border-brown/10 bg-white p-5">
          <Field label="Token" htmlFor="token" required>
            <Input id="token" name="token" required placeholder="Token rahasia" />
          </Field>
          <Button type="submit" className="w-full">
            Buka pesanan
          </Button>
        </form>
      </div>
    );
  }

  const view = await getOrderStatus(kode, token);

  if (!view) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <h1 className="font-display text-3xl font-bold">Pesanan tidak ditemukan</h1>
        <p className="mt-2 text-sm text-brown/70">
          Kode atau token tidak cocok. Periksa link yang kamu terima dari
          WhatsApp.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-deep">
        Lacak
      </p>
      <h1 className="mt-1 font-display text-3xl font-bold">Status pesanan</h1>
      <div className="mt-8">
        <OrderStatusView view={view} token={token} />
      </div>
    </div>
  );
}
