import { tandaiPayout } from "@/app/admin/(panel)/rekap/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { requireAdminContext } from "@/lib/auth";
import { formatDate, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Rekap pembayaran mitra" };

interface SaleRow {
  partner_id: string | null;
  qty: number;
  harga_snapshot: number;
  harga_mitra_snapshot: number;
  partners: { nama: string } | null;
}

interface PayoutRow {
  partner_id: string;
  status: string;
  jumlah_dibayar: number;
  bukti_transfer: string | null;
}

function currentPeriode(): string {
  return new Date()
    .toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" })
    .slice(0, 7);
}

function monthRange(periode: string): { startIso: string; endIso: string } {
  const [year, month] = periode.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1) - 7 * 3600 * 1000);
  const end = new Date(Date.UTC(year, month, 1) - 7 * 3600 * 1000);
  return { startIso: start.toISOString(), endIso: end.toISOString() };
}

export default async function AdminPayoutPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string; error?: string }>;
}) {
  const { periode: rawPeriode, error } = await searchParams;
  const periode = /^\d{4}-\d{2}$/.test(rawPeriode ?? "") ? rawPeriode! : currentPeriode();
  const { startIso, endIso } = monthRange(periode);
  const { supabase } = await requireAdminContext();

  const [{ data: salesData }, { data: payoutsData }] = await Promise.all([
    supabase
      .from("order_items")
      .select(
        "partner_id, qty, harga_snapshot, harga_mitra_snapshot, partners(nama), orders!inner(status_pembayaran, paid_at)",
      )
      .eq("orders.status_pembayaran", "dibayar")
      .gte("orders.paid_at", startIso)
      .lt("orders.paid_at", endIso),
    supabase
      .from("partner_payouts")
      .select("partner_id, status, jumlah_dibayar, bukti_transfer")
      .eq("periode", periode),
  ]);

  const sales = (salesData ?? []) as unknown as SaleRow[];
  const payouts = (payoutsData ?? []) as PayoutRow[];

  const aggregates = new Map<
    string,
    { nama: string; porsi: number; hakMitra: number; komisi: number }
  >();
  for (const row of sales) {
    const key = row.partner_id ?? "tanpa-mitra";
    const entry = aggregates.get(key) ?? {
      nama: row.partners?.nama ?? "Tanpa mitra",
      porsi: 0,
      hakMitra: 0,
      komisi: 0,
    };
    entry.porsi += row.qty;
    entry.hakMitra += Number(row.harga_mitra_snapshot) * row.qty;
    entry.komisi +=
      (Number(row.harga_snapshot) - Number(row.harga_mitra_snapshot)) * row.qty;
    aggregates.set(key, entry);
  }
  const rows = Array.from(aggregates.entries()).sort((a, b) =>
    a[1].nama.localeCompare(b[1].nama),
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold">Rekap pembayaran mitra</h1>
        <p className="text-sm text-brown/60">
          Hak mitra dihitung dari pesanan berstatus dibayar, memakai harga snapshot saat
          pesanan dibuat.
        </p>
      </div>

      <form method="get" className="flex flex-wrap items-end gap-2 rounded-2xl border border-brown/10 bg-white p-3">
        <label className="text-sm">
          <span className="mb-1 block font-semibold">Periode</span>
          <Input type="month" name="periode" defaultValue={periode} />
        </label>
        <Button type="submit" variant="outline">
          Tampilkan
        </Button>
      </form>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <p className="text-xs text-brown/50">
        Periode {periode}: {formatDate(`${periode}-01T00:00:00+07:00`)} sampai akhir bulan.
        {" "}{sales.length} baris penjualan.
      </p>

      <div className="overflow-x-auto rounded-2xl border border-brown/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-brown/50">
            <tr>
              <th className="px-4 py-2">Mitra</th>
              <th className="px-4 py-2">Porsi</th>
              <th className="px-4 py-2">Hak mitra</th>
              <th className="px-4 py-2">Komisi Lapau</th>
              <th className="px-4 py-2">Status bayar</th>
              <th className="px-4 py-2">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brown/10">
            {rows.map(([partnerId, entry]) => {
              const payout = payouts.find((row) => row.partner_id === partnerId);
              return (
                <tr key={partnerId}>
                  <td className="px-4 py-2 font-semibold">{entry.nama}</td>
                  <td className="px-4 py-2">{entry.porsi}</td>
                  <td className="px-4 py-2">{formatRupiah(entry.hakMitra)}</td>
                  <td className="px-4 py-2">{formatRupiah(entry.komisi)}</td>
                  <td className="px-4 py-2">
                    {payout ? (
                      <div className="flex flex-col gap-1">
                        <Badge tone={payout.status === "ditransfer" ? "leaf" : "neutral"}>
                          {payout.status}
                        </Badge>
                        <span className="text-xs text-brown/50">
                          {formatRupiah(Number(payout.jumlah_dibayar))}
                        </span>
                      </div>
                    ) : (
                      <Badge tone="orange">belum dibayar</Badge>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {partnerId !== "tanpa-mitra" ? (
                      <form action={tandaiPayout} className="flex flex-wrap items-center gap-2">
                        <input type="hidden" name="partner_id" value={partnerId} />
                        <input type="hidden" name="periode" value={periode} />
                        <input type="hidden" name="total_penjualan" value={entry.hakMitra + entry.komisi} />
                        <input type="hidden" name="komisi" value={entry.komisi} />
                        <input type="hidden" name="jumlah_dibayar" value={entry.hakMitra} />
                        <input
                          name="bukti"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="max-w-40 text-xs"
                          aria-label="Bukti transfer"
                        />
                        <Button type="submit" variant="outline" size="sm">
                          Tandai ditransfer
                        </Button>
                      </form>
                    ) : null}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-brown/50">
                  Belum ada penjualan dibayar di periode ini.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
