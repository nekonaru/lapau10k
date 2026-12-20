import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { requireAdminContext } from "@/lib/auth";
import { formatDateTime, formatRupiah } from "@/lib/format";
import type { PartnerSubmission } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Pengajuan mitra" };

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; hasil?: string }>;
}) {
  const { status, hasil } = await searchParams;
  const { supabase } = await requireAdminContext();

  let query = supabase
    .from("partner_submissions")
    .select("*, categories(id, nama)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) query = query.eq("status", status);
  if (hasil) query = query.eq("hasil_validasi", hasil);
  const { data } = await query;
  const submissions = (data ?? []) as PartnerSubmission[];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold">Pengajuan mitra</h1>
        <p className="text-sm text-brown/60">
          Antrean pengajuan produk titipan beserta hasil validasi kemiripan.
        </p>
      </div>

      <form method="get" className="flex flex-wrap gap-2 rounded-2xl border border-brown/10 bg-white p-3">
        <Select name="status" defaultValue={status ?? ""} className="max-w-44">
          <option value="">Semua status</option>
          <option value="menunggu">Menunggu</option>
          <option value="diterima">Diterima</option>
          <option value="ditolak">Ditolak</option>
        </Select>
        <Select name="hasil" defaultValue={hasil ?? ""} className="max-w-44">
          <option value="">Semua hasil</option>
          <option value="lolos">Lolos</option>
          <option value="abu-abu">Abu-abu</option>
          <option value="ditolak">Ditolak otomatis</option>
        </Select>
        <Button type="submit" variant="outline">
          Filter
        </Button>
        <Link href="/admin/pengajuan" className="self-center text-sm text-brown/50 hover:text-orange-deep">
          Reset
        </Link>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-brown/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-brown/50">
            <tr>
              <th className="px-4 py-2">Produk</th>
              <th className="px-4 py-2">Mitra</th>
              <th className="px-4 py-2">Kategori</th>
              <th className="px-4 py-2">Validasi</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Masuk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brown/10">
            {submissions.map((submission) => (
              <tr key={submission.id} className="hover:bg-cream/60">
                <td className="px-4 py-2">
                  <Link href={`/admin/pengajuan/${submission.id}`} className="font-semibold hover:text-orange-deep">
                    {submission.nama_produk}
                  </Link>
                  <p className="text-xs text-brown/50">{submission.jenis_produk}</p>
                </td>
                <td className="px-4 py-2">
                  <p>{submission.nama_mitra}</p>
                  <p className="text-xs text-brown/50">{submission.no_wa}</p>
                </td>
                <td className="px-4 py-2">{submission.categories?.nama ?? "-"}</td>
                <td className="px-4 py-2">
                  <div className="flex items-center gap-2">
                    <Badge
                      tone={
                        submission.hasil_validasi === "lolos"
                          ? "leaf"
                          : submission.hasil_validasi === "abu-abu"
                            ? "orange"
                            : "red"
                      }
                    >
                      {submission.hasil_validasi}
                    </Badge>
                    <span className="text-xs text-brown/50">
                      {Number(submission.skor_kemiripan).toFixed(2)}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-2">
                  <Badge tone={submission.status === "menunggu" ? "brown" : submission.status === "diterima" ? "leaf" : "neutral"}>
                    {submission.status}
                  </Badge>
                </td>
                <td className="px-4 py-2 text-xs text-brown/50">
                  {formatDateTime(submission.created_at)}
                </td>
              </tr>
            ))}
            {submissions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-brown/50">
                  Tidak ada pengajuan.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-brown/50">
        Harga yang diajukan mitra adalah harga mitra. Komisi Lapau ={" "}
        {formatRupiah(10000)} dikurangi harga tersebut.
      </p>
    </div>
  );
}
