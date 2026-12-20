import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export const metadata = { title: "Cek status pesanan" };

export default async function CekPesananPage({
  searchParams,
}: {
  searchParams: Promise<{ kode?: string; token?: string }>;
}) {
  const { kode, token } = await searchParams;
  if (kode && token) {
    redirect(`/pesanan/${encodeURIComponent(kode)}?token=${encodeURIComponent(token)}`);
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-deep">
        Lacak
      </p>
      <h1 className="mt-1 font-display text-3xl font-bold">Cek status pesanan</h1>
      <p className="mt-2 text-sm text-brown/70">
        Masukkan kode pesanan dan token dari link WhatsApp yang dikirim saat
        checkout.
      </p>
      <form method="get" className="mt-6 space-y-4 rounded-3xl border border-brown/10 bg-white p-5">
        <Field label="Kode pesanan" htmlFor="kode" required>
          <Input id="kode" name="kode" required placeholder="ORD-20261220-001" />
        </Field>
        <Field label="Token" htmlFor="token" required hint="Ada di link status pesanan.">
          <Input id="token" name="token" required placeholder="Token rahasia" />
        </Field>
        <Button type="submit" className="w-full">
          Lihat status
        </Button>
      </form>
    </div>
  );
}
